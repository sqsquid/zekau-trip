# Supabase next steps (Shima Onsen Trip)

## 1. Run the setup SQL
1. Open your project **Shima Onsen Trip**
2. Go to **SQL** → New query (or SQL Editor)
3. Paste everything from `setup.sql`
4. Click **Run**

This creates:
- table `trip_state` (shared trip JSON)
- storage bucket `trip-images` (uploaded photos)
- open read/write policies for the shared board

## 2. Copy API keys
1. Open **Project Settings** → **API**
2. Copy:
   - **Project URL**
   - **anon public** key

## 3. Send those two values back in chat
Reply with:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

Then the app will be rebuilt so edits + photo uploads save to Supabase for every device.
