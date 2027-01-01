// Account system: guest-first, optional Supabase Google login.
// Config placeholders are EMPTY on purpose. Abyaan adds the public Project
// URL + anon public key after creating his Supabase project (see
// SUPABASE-SETUP.md). Never put a service_role key or password here.
export const SUPABASE_URL = 'https://mzzynxdxoitfuwybphkc.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_uR1tKTzHC9EaNENU7pO7aA_lS7mPcDF';
const SUPABASE_CDN =
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';

export interface AccountUser {
  id: string;
  name: string;
  email: string;
  googleAvatarUrl: string; // https-only, validated
}

export interface ProfileState {
  customAvatarDataUrl: string; // '' = use Google picture / guest initial
}

export const isSupabaseConfigured = (): boolean =>
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(SUPABASE_URL) &&
  SUPABASE_ANON_KEY.length > 20;

export function safeHttpsUrl(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2048) return '';
  try {
    const u = new URL(value);
    return u.protocol === 'https:' ? u.toString() : '';
  } catch {
    return '';
  }
}

export function sanitizeProfile(raw: unknown): ProfileState {
  const p = (raw ?? {}) as Partial<ProfileState>;
  const data = typeof p.customAvatarDataUrl === 'string' ? p.customAvatarDataUrl : '';
  const ok =
    /^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/=]+$/.test(data) &&
    data.length <= 400_000;
  return { customAvatarDataUrl: ok ? data : '' };
}

const profileKey = (ns: string) => `hackers_drawer:user:${ns}:profile`;

export function loadProfile(ns: string): ProfileState {
  try {
    return sanitizeProfile(JSON.parse(window.localStorage.getItem(profileKey(ns)) || 'null'));
  } catch {
    return { customAvatarDataUrl: '' };
  }
}

export function saveProfile(ns: string, profile: ProfileState): void {
  try {
    window.localStorage.setItem(profileKey(ns), JSON.stringify(sanitizeProfile(profile)));
  } catch {
    // quota: ignore gracefully
  }
}

// Validate + downscale an uploaded profile picture to a small data URL.
export async function processAvatarUpload(file: File): Promise<string> {
  if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
    throw new Error('Please choose a PNG, JPG or WebP image.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('The image must be smaller than 2MB.');
  }
  const bitmap = await createImageBitmap(file);
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('The image could not be processed.');
  const side = Math.min(bitmap.width, bitmap.height);
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size
  );
  return canvas.toDataURL('image/jpeg', 0.85);
}

// --- Supabase (loaded only when configured; guest mode = zero network) ---
type SupabaseClient = {
  auth: {
    getSession: () => Promise<{ data: { session: unknown } }>;
    signInWithOAuth: (o: object) => Promise<{ error: unknown }>;
    signOut: () => Promise<unknown>;
    onAuthStateChange: (cb: (e: string, s: unknown) => void) => {
      data: { subscription: { unsubscribe: () => void } };
    };
  };
  from: (t: string) => {
    select: (c: string) => {
      eq: (c: string, v: string) => {
        maybeSingle: () => Promise<{ data: unknown; error: unknown }>;
      };
    };
    upsert: (row: object) => Promise<{ error: unknown }>;
  };
};

let clientPromise: Promise<SupabaseClient> | null = null;

export function getSupabaseClient(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured()) return Promise.reject(new Error('not-configured'));
  if (!clientPromise) {
    clientPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SUPABASE_CDN;
      script.async = true;
      script.onload = () => {
        const lib = (window as unknown as { supabase?: { createClient: Function } }).supabase;
        if (!lib) return reject(new Error('supabase-load-failed'));
        resolve(lib.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) as SupabaseClient);
      };
      script.onerror = () => reject(new Error('supabase-load-failed'));
      document.head.appendChild(script);
    });
  }
  return clientPromise;
}

export function userFromSession(session: unknown): AccountUser | null {
  const s = session as {
    user?: {
      id?: string;
      email?: string;
      user_metadata?: Record<string, unknown>;
    };
  } | null;
  const u = s?.user;
  if (!u?.id || !/^[a-zA-Z0-9-]{8,64}$/.test(u.id)) return null;
  const meta = u.user_metadata ?? {};
  const name =
    typeof meta.full_name === 'string'
      ? meta.full_name.slice(0, 80)
      : typeof meta.name === 'string'
        ? meta.name.slice(0, 80)
        : 'Reader';
  return {
    id: u.id,
    name,
    email: typeof u.email === 'string' ? u.email.slice(0, 160) : '',
    googleAvatarUrl: safeHttpsUrl(meta.avatar_url) || safeHttpsUrl(meta.picture),
  };
}

const QUEUE_KEY = 'hackers_drawer:sync-pending';
export const markSyncPending = () => {
  try {
    window.localStorage.setItem(QUEUE_KEY, '1');
  } catch { /* ignore */ }
};
export const clearSyncPending = () => {
  try {
    window.localStorage.removeItem(QUEUE_KEY);
  } catch { /* ignore */ }
};
export const hasSyncPending = (): boolean => {
  try {
    return window.localStorage.getItem(QUEUE_KEY) === '1';
  } catch {
    return false;
  }
};
