import { useRef, useState } from 'react';
import { Camera, LogOut, RotateCcw, ShieldCheck, User, X } from 'lucide-react';
import {
  AccountUser,
  ProfileState,
  isSupabaseConfigured,
  processAvatarUpload,
} from '../utils/account';
import { InstallAppSection } from './PwaPrompts';

interface AccountSheetProps {
  open: boolean;
  user: AccountUser | null;
  profile: ProfileState;
  syncStatus: string;
  onClose: () => void;
  onGoogleLogin: () => Promise<string | null>; // returns message or null
  onSignOut: () => void;
  onProfileChange: (p: ProfileState) => void;
  onOpenPrivacy: () => void;
}

export function avatarSrc(user: AccountUser | null, profile: ProfileState): string {
  return profile.customAvatarDataUrl || user?.googleAvatarUrl || '';
}

export function AccountSheet({
  open,
  user,
  profile,
  syncStatus,
  onClose,
  onGoogleLogin,
  onSignOut,
  onProfileChange,
  onOpenPrivacy,
}: AccountSheetProps) {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  const src = avatarSrc(user, profile);
  const configured = isSupabaseConfigured();

  const handleLogin = async () => {
    setBusy(true);
    const msg = await onGoogleLogin();
    setBusy(false);
    if (msg) setMessage(msg);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await processAvatarUpload(file);
      onProfileChange({ customAvatarDataUrl: dataUrl });
      setMessage('Profile picture updated ✅');
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'The image could not be uploaded.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Account and settings"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[440px] max-h-[92vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-white/10 bg-[#141416] p-6 text-[#faf9f6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="text-xl font-extrabold tracking-tight">Account &amp; Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account settings"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-[#232325]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          {src ? (
            <img
              src={src}
              alt="Profile"
              className="h-16 w-16 rounded-full object-cover border-2 border-[#d01024]"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[#232325] border-2 border-[#d01024]">
              <User className="h-7 w-7 text-[#bdbdc3]" aria-hidden="true" />
            </span>
          )}
          <div className="min-w-0">
            <div className="font-bold truncate">{user ? user.name : 'Guest Reader'}</div>
            <div className="text-sm text-[#bdbdc3] truncate">
              {user ? user.email : 'Guest mode — all features free, data stays on this device'}
            </div>
            <div className="text-xs text-[#8e8e95] mt-0.5">{syncStatus}</div>
          </div>
        </div>

        {!user && (
          <button
            type="button"
            disabled={busy}
            onClick={handleLogin}
            className="mt-6 w-full rounded-[4px] bg-[#faf9f6] px-4 py-3 text-sm font-bold text-[#111113] transition-colors hover:bg-white disabled:opacity-60"
          >
            {busy ? 'Opening Google…' : 'Continue with Google'}
          </button>
        )}
        {!user && !configured && (
          <p className="mt-2 text-xs leading-relaxed text-[#8e8e95]">
            Google login setup is still pending. The app works fully in Guest mode — no feature is locked.
          </p>
        )}

        <h3 className="mt-7 text-sm font-bold uppercase tracking-wide text-[#bdbdc3]">
          Profile picture
        </h3>
        <p className="mt-1 text-sm text-[#bdbdc3]">
          {user
            ? 'This picture comes from your Google account. You can replace it with your own picture if you like.'
            : 'You can add your own picture. It will be saved on this device.'}
        </p>
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          aria-label="Upload profile picture"
          onChange={(e) => {
            void handleUpload(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#d01024] px-3.5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-[#e5192d]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            Change picture
          </button>
          {profile.customAvatarDataUrl && (
            <button
              type="button"
              onClick={() => {
                onProfileChange({ customAvatarDataUrl: '' });
                setMessage(
                  user
                    ? 'Google picture restored ✅'
                    : 'Custom picture removed ✅'
                );
              }}
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#232325] px-3.5 py-2.5 text-sm font-bold text-[#faf9f6] transition-colors hover:bg-[#2c2c2f]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              {user ? 'Use Google picture' : 'Remove picture'}
            </button>
          )}
        </div>

        {message && (
          <p className="mt-4 rounded-md bg-[#1a1a1d] px-3 py-2.5 text-sm text-[#ceced3]" role="status">
            {message}
          </p>
        )}

        <InstallAppSection />

        <div className="mt-7 flex flex-wrap items-center gap-2 border-t border-white/10 pt-5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenPrivacy();
            }}
            className="inline-flex items-center gap-2 rounded-[4px] bg-[#232325] px-3.5 py-2.5 text-sm font-bold text-[#faf9f6] transition-colors hover:bg-[#2c2c2f]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Privacy Policy &amp; License
          </button>
          {user && (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center gap-2 rounded-[4px] bg-[#232325] px-3.5 py-2.5 text-sm font-bold text-[#faf9f6] transition-colors hover:bg-[#2c2c2f]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out (Guest mode)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
