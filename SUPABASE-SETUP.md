# Supabase Google Login — Setup Guide (easy steps for Abyaan)

The app currently runs fully in **Guest mode**. Google login will turn on
once you create your Supabase project and provide 2 public values. No rush —
do it whenever you are ready.

## Steps

1. Create an account at https://supabase.com (with GitHub/Google) and create
   a **New project**. Write the database password down somewhere safe —
   **never send it to me**.
2. After the project opens, go to the left menu: **SQL Editor** → paste the
   full code from `supabase/schema.sql` and press **Run**. (This creates the
   table and the security rules.)
3. Left menu: **Authentication → Providers → Google** → enable it.
   You will need to create an OAuth client in Google Cloud Console; Supabase
   shows a callback URL on that page — paste it into Google, then paste
   Google's Client ID + Client Secret back into Supabase.
   (Do not send me the Client Secret either — it only goes on the Supabase
   page.)
4. In **Authentication → URL Configuration**, set the Site URL to your live
   site (for example `https://hackers-drawer.vercel.app`) and add the same
   URL under Redirect URLs.
5. From **Project Settings → API**, give me these 2 values:
   - **Project URL** (for example `https://xxxx.supabase.co`)
   - **anon public** key
   Both are public values that belong in the app. **Never give the
   `service_role` key** — that one is secret and the app does not need it.
6. I will add these 2 values to `src/utils/account.ts` and redeploy, then we
   will test real Google login + sync.

## Where does the data go?

- Guest: everything stays only in this device's browser.
- Google login: your My Drawer data syncs to your own private row, and only
  your account can read or change it (RLS). Your profile picture comes from
  Google; you can also set your own picture from Settings.
