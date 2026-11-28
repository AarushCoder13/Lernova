# LEARNOVA — Supabase Backend & Database Setup Guide

**LEARNOVA** utilizes PostgreSQL via **Supabase** for relational data persistence, Row Level Security (RLS) enforcement, user authentication, and object storage.

---

## 1. Project Creation
1. Go to [https://supabase.com](https://supabase.com) and sign in.
2. Click **New Project** and name it `learnova-production` (or `learnova-staging`).
3. Select your preferred database region and set a strong database password.

---

## 2. Apply Database Schema & Migrations
1. Navigate to the **SQL Editor** in your Supabase dashboard.
2. Open and copy the contents of [`supabase/schema.sql`](./schema.sql).
3. Paste it into the SQL Editor and click **Run**.
   - This sets up:
     - `profiles`, `institutes`, `courses`, `batches`, `enrollments`
     - `attendance`, `assignments`, `assignment_submissions`
     - `exams`, `exam_results`, `fees`, `announcements`, `study_materials`
     - Row Level Security (RLS) policies for Admin, Teacher, and Student roles
     - Automated `handle_new_user()` trigger on auth signups

---

## 3. Seed Demo Data (Optional)
1. Open the SQL Editor again.
2. Copy the contents of [`supabase/seed.sql`](./seed.sql).
3. Paste and click **Run**.
   - Populates initial batches (Quantum Titans, Calculus Elite), courses, initial enrolled scholars, sample fees, and notices.

---

## 4. Configure Supabase Storage Bucket
1. Go to the **Storage** section in your Supabase dashboard.
2. Click **New Bucket**:
   - Name: `learnova-storage`
   - Set to **Public** (or configure download signed URLs)
3. Allow uploads for authenticated faculty and students for homework submissions and lecture handouts.

---

## 5. Connecting Web & Mobile Applications

### Web Application (`packages/web/.env`)
```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

### Mobile Application (`packages/mobile/.env`)
```bash
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```

> [!TIP]
> Both Web and Mobile apps are built with intelligent fallback handling: if real Supabase credentials are not present, the applications start smoothly in an interactive offline demo mode with sample records and instantaneous role switching!
