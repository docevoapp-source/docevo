# 12 — Phase 2 Kickoff Guide

> Step-by-step. Do them in order. Each step takes 10–45 minutes.

---

## Pre-requisites

Before you start, you need accounts on these (all free):

| Service | Sign Up | What It's For |
|---|---|---|
| **Supabase** | [supabase.com](https://supabase.com) | Database + Auth + Edge Functions |
| **Google Cloud** | [console.cloud.google.com](https://console.cloud.google.com) | Google Sign-In OAuth credentials |
| **Apple Developer** | [developer.apple.com](https://developer.apple.com) | Apple Sign-In (only if shipping to App Store, $99/year) |
| **Cloudinary** | [cloudinary.com](https://cloudinary.com) | Image storage (logos, avatars, thumbnails) |
| **Resend** | [resend.com](https://resend.com) | Email delivery (magic links, notifications) |

---

## Part A — Dashboard Setup (No Code)

### A1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) → sign up / log in
2. Click **New Project**
3. Settings:
   - **Name:** `docevo`
   - **Database password:** generate a strong one → save it in a password manager
   - **Region:** `South Asia (Mumbai) ap-south-1` — closest to your users
4. Wait ~2 mins for it to provision
5. Go to **Settings → API** and copy these two values:

```
SUPABASE_URL=https://xxxxxxxx.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Save them — you'll paste them into the app later.

---

### A2. Create Database Tables

1. In Supabase dashboard → **SQL Editor**
2. Click **New Query**
3. Paste this entire block and hit **Run**:

```sql
-- =============================================
-- DOCEVO — Phase 2 Database Schema
-- =============================================

-- 1. TENANTS (one per business)
CREATE TABLE tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  industry TEXT,
  phone TEXT,
  email TEXT,
  city TEXT,
  logo_url TEXT,
  plan TEXT DEFAULT 'trial',
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 2. USERS (Supabase Auth user → app profile)
CREATE TABLE users (
  id UUID PRIMARY KEY REFERENCES auth.users(id),
  tenant_id UUID REFERENCES tenants(id),
  full_name TEXT,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. TENANT MEMBERS (who belongs to which business)
CREATE TABLE tenant_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('owner', 'member')),
  invited_at TIMESTAMPTZ DEFAULT now(),
  joined_at TIMESTAMPTZ,
  UNIQUE (tenant_id, user_id)
);

-- 4. FOLDERS
CREATE TABLE folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  parent_id UUID REFERENCES folders(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 5. TEMPLATES
CREATE TABLE templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  doc_type TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'custom',
  sections_json JSONB NOT NULL DEFAULT '[]',
  theme_json JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 6. DOCUMENTS
CREATE TABLE documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  folder_id UUID REFERENCES folders(id),
  template_id UUID REFERENCES templates(id),
  template_name TEXT,
  doc_type TEXT NOT NULL,
  doc_number TEXT,
  client_name TEXT,
  status TEXT DEFAULT 'draft',
  sections_json JSONB NOT NULL DEFAULT '[]',
  theme_json JSONB NOT NULL DEFAULT '{}',
  total_amount NUMERIC,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- 7. NUMBER SEQUENCES (for auto-numbering invoices, quotes, etc.)
CREATE TABLE number_sequences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  doc_type TEXT NOT NULL,
  prefix TEXT NOT NULL DEFAULT '',
  last_number INT NOT NULL DEFAULT 0,
  UNIQUE (tenant_id, doc_type)
);

-- 8. EXPORTED FILES (PDF export history)
CREATE TABLE exported_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  document_id UUID REFERENCES documents(id) NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  exported_at TIMESTAMPTZ DEFAULT now()
);

-- 9. NOTIFICATIONS
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 10. SHARE LINKS
CREATE TABLE share_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  document_id UUID REFERENCES documents(id) NOT NULL,
  token TEXT UNIQUE NOT NULL DEFAULT encode(gen_random_bytes(24), 'hex'),
  expires_at TIMESTAMPTZ,
  view_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 11. CLIENTS (address book)
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  city TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

-- =============================================
-- ROW LEVEL SECURITY — Every table locked down
-- =============================================

ALTER TABLE tenants        ENABLE ROW LEVEL SECURITY;
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE folders        ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates      ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents      ENABLE ROW LEVEL SECURITY;
ALTER TABLE number_sequences ENABLE ROW LEVEL SECURITY;
ALTER TABLE exported_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications  ENABLE ROW LEVEL SECURITY;
ALTER TABLE share_links    ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients        ENABLE ROW LEVEL SECURITY;

-- Helper: get current user's tenant_id from JWT
CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID AS $$
  SELECT tenant_id FROM users WHERE id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- RLS policies — user can only see/modify their own tenant's data
CREATE POLICY tenant_read ON tenants FOR ALL
  USING (id = get_tenant_id());

CREATE POLICY tenant_read ON users FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON tenant_members FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON folders FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON templates FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON documents FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON number_sequences FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON exported_files FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON notifications FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON share_links FOR ALL
  USING (tenant_id = get_tenant_id());

CREATE POLICY tenant_read ON clients FOR ALL
  USING (tenant_id = get_tenant_id());

-- =============================================
-- INDEXES for performance
-- =============================================

CREATE INDEX idx_documents_tenant ON documents(tenant_id);
CREATE INDEX idx_documents_folder ON documents(folder_id);
CREATE INDEX idx_documents_status ON documents(tenant_id, status);
CREATE INDEX idx_folders_tenant ON folders(tenant_id);
CREATE INDEX idx_folders_parent ON folders(parent_id);
CREATE INDEX idx_templates_tenant ON templates(tenant_id);
CREATE INDEX idx_notifications_tenant ON notifications(tenant_id, read);
CREATE INDEX idx_share_links_token ON share_links(token);
CREATE INDEX idx_clients_tenant ON clients(tenant_id);
```

4. You should see "Success. No rows returned" — that means all tables are created.

---

### A3. Configure Google Sign-In

**Google Cloud Console:**

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project → name: `docevo`
3. Go to **APIs & Services → OAuth consent screen**
   - User type: **External**
   - App name: `Docevo`
   - User support email: your email
   - Save
4. Go to **APIs & Services → Credentials → Create Credentials → OAuth Client ID**
5. Create **3 clients**:

| Type | For | You Need |
|---|---|---|
| **Web application** | Supabase redirect | Set redirect URI to `https://xxxx.supabase.co/auth/v1/callback` |
| **Android** | Expo Android app | Package name: `com.docevo.app` + SHA-1 from `expo credentials:manager` |
| **iOS** | Expo iOS app | Bundle ID: `com.docevo.app` |

6. Copy the **Web client ID** and **Web client secret**

**Supabase Dashboard:**

1. Go to **Authentication → Providers → Google**
2. Toggle **Enable**
3. Paste Web Client ID + Web Client Secret
4. Save

---

### A4. Configure Email Magic Link

**In Supabase Dashboard:**

1. Go to **Authentication → Providers → Email**
2. Make sure **Enable Email** is ON
3. Turn ON **Enable Magic Link**
4. Turn OFF **Enable Email Signup** (we handle signup via our own flow)

**For custom email (optional, better deliverability):**

1. Sign up at [resend.com](https://resend.com)
2. Add and verify your domain
3. In Supabase → **Settings → Auth → SMTP Settings → Enable Custom SMTP**
4. Enter Resend SMTP details:
   ```
   Host: smtp.resend.com
   Port: 465
   Username: resend
   Password: re_xxxx (your Resend API key)
   Sender: noreply@yourdomain.com
   ```

---

### A5. Set Up Cloudinary

1. Go to [cloudinary.com](https://cloudinary.com) → sign up free
2. From dashboard, note your:
   ```
   Cloud Name: xxxxxxx
   ```
3. Go to **Settings → Upload → Upload Presets → Add**
   - Preset name: `docevo_unsigned`
   - Signing mode: **Unsigned**
   - Folder: `docevo`
   - Save

That's it. No API key needed for unsigned uploads from the app.

---

## Part B — App Code Changes

### B1. Install Packages

Run this in your docevo directory:

```bash
npx expo install @supabase/supabase-js
npx expo install expo-auth-session expo-crypto expo-web-browser
npx expo install expo-apple-authentication
npx expo install expo-secure-store
npx expo install @react-native-async-storage/async-storage
```

---

### B2. Create Supabase Client

Create `src/services/supabase.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const SUPABASE_URL = 'https://xxxx.supabase.co';       // ← from Step A1
const SUPABASE_ANON_KEY = 'eyJhbGciOi...';              // ← from Step A1

const secureStoreAdapter = {
  getItem: (key: string) => SecureStore.getItemAsync(key),
  setItem: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  removeItem: (key: string) => SecureStore.deleteItemAsync(key),
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: Platform.OS === 'web' ? undefined : secureStoreAdapter,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
```

---

### B3. Upgrade AuthContext (mock → real Supabase)

Replace `src/context/AuthContext.tsx` with real auth:

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabase';

interface AuthContextValue {
  isLoggedIn: boolean;
  session: Session | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  isLoggedIn: false,
  session: null,
  loading: true,
  signInWithGoogle: async () => {},
  signInWithEmail: async () => ({}),
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on app launch
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s);
      setLoading(false);
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, s) => setSession(s)
    );

    return () => subscription.unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    // This will be wired with expo-auth-session in the Login screen
    // The Login screen calls Google OAuth, gets id_token,
    // then calls supabase.auth.signInWithIdToken()
  };

  const signInWithEmail = async (email: string) => {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: true },
    });
    if (error) return { error: error.message };
    return {};
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn: !!session,
        session,
        loading,
        signInWithGoogle,
        signInWithEmail,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
```

---

### B4. Update Login Screen (add Google + Email Magic Link)

The Login screen gets three sign-in options:

```
┌────────────────────────────────────────┐
│                                        │
│           [Docevo Logo]                │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  🔵  Continue with Google        │  │
│  └──────────────────────────────────┘  │
│                                        │
│  ┌──────────────────────────────────┐  │
│  │  ⚫  Continue with Apple         │  │  ← only shows on iOS
│  └──────────────────────────────────┘  │
│                                        │
│  ──────────── or ────────────          │
│                                        │
│  [ email@example.com              ]    │
│  ┌──────────────────────────────────┐  │
│  │  Send Magic Link                 │  │
│  └──────────────────────────────────┘  │
│                                        │
│  Check your email for a login link.    │
│                                        │
└────────────────────────────────────────┘
```

---

### B5. Create Sync Service

Create `src/services/sync.ts` — the bridge between SQLite and Supabase:

```
Phone SQLite (local)  ←→  Supabase Postgres (cloud)

Pull: "Give me everything updated since my last sync"
Push: "Here are the rows I changed locally"
```

---

### B6. Upload Logo to Cloudinary

In the BusinessProfile screen, add image picker → Cloudinary upload:

```typescript
import * as ImagePicker from 'expo-image-picker';

const CLOUD_NAME = 'xxxxxxx';  // ← from Step A5

const pickAndUploadLogo = async () => {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled) return;

  const formData = new FormData();
  formData.append('file', {
    uri: result.assets[0].uri,
    type: 'image/jpeg',
    name: 'logo.jpg',
  } as any);
  formData.append('upload_preset', 'docevo_unsigned');
  formData.append('folder', `docevo/${tenantId}/logos`);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    { method: 'POST', body: formData }
  );
  const data = await res.json();
  return data.secure_url;  // ← store this URL in tenants.logo_url
};
```

---

## Build Order (Week by Week)

```
WEEK 1 — Setup (no code)
├── A1. Create Supabase project
├── A2. Run database schema SQL
├── A3. Configure Google OAuth
├── A4. Configure Email Magic Link
└── A5. Set up Cloudinary

WEEK 2 — Auth (app code)
├── B1. Install packages
├── B2. Create Supabase client
├── B3. Upgrade AuthContext (mock → real)
├── B4. Update Login screen (Google + Email)
└── Test: sign in → create profile → dashboard

WEEK 3 — Sync Engine
├── B5. Create sync service
├── Wire push on document save
├── Wire pull on app foreground
├── Handle conflict-copy for documents
└── Test: create doc on phone A → appears on phone B

WEEK 4 — Cloud Features
├── B6. Logo upload (Cloudinary)
├── Edge Function: claim-doc-number
├── Edge Function: share-link renderer
└── Test: share link opens in browser

WEEK 5 — Polish
├── Edge Function: Razorpay webhook
├── Push notifications (Expo Push)
├── Error tracking (Sentry)
└── Test full end-to-end flow

WEEK 6 — Bug Fix + Ship
├── Test on Android + iOS + Web
├── Fix edge cases
└── Ship Phase 2 🚀
```

---

## Your First Action

```
Step 1 → Open supabase.com → Create free account → Create project
Step 2 → Paste the SQL from A2 into the SQL Editor → Run
Step 3 → Come back and tell me "Supabase is ready"
         → I'll wire everything into the app code
```

That's it. Start with Supabase, everything else follows.
