# Supabase Google Login — Setup Guide (Abyaan ke liye, easy steps)

App abhi **Guest mode** mein poori chalti hai. Google login tab on hoga jab
tum apna Supabase project bana kar 2 public values doge. Koi jaldi nahi —
jab ready ho tab karna.

## Steps

1. https://supabase.com par account banao (GitHub/Google se), **New project**
   banao. Database password kahin safe likh lo — **mujhe kabhi mat bhejna**.
2. Project khulne ke baad left menu: **SQL Editor** → `supabase/schema.sql`
   ka poora code paste karke **Run** dabao. (Ye table + security rules banata hai.)
3. Left menu: **Authentication → Providers → Google** → Enable karo.
   Google Cloud Console mein OAuth client banana padega; Supabase wahi page
   par callback URL dega, wo Google mein paste karna hai, phir Google ki
   Client ID + Client Secret Supabase mein paste karni hai.
   (Client Secret bhi mujhe mat bhejna — sirf Supabase page par lagani hai.)
4. **Authentication → URL Configuration** mein Site URL apni live site ka
   rakho (jaise `https://hackers-drawer.vercel.app`) aur Redirect URLs mein
   wahi URL add karo.
5. **Project Settings → API** se ye 2 values mujhe do:
   - **Project URL** (jaise `https://xxxx.supabase.co`)
   - **anon public** key
   Ye dono public values hain, app mein lagti hain. **`service_role` key
   kabhi mat dena** — wo secret hai, app ko us ki zaroorat nahi.
6. Main ye 2 values `src/utils/account.ts` mein laga kar redeploy kar dunga,
   phir real Google login + sync test hoga.

## Data kahan jata hai?

- Guest: sab kuch sirf device ke browser mein.
- Google login: My Drawer data tumhari apni private row mein sync hota hai,
  sirf tumhara account use padh/badal sakta hai (RLS). Profile picture
  Google se aati hai; settings se apni picture bhi laga sakte ho.
