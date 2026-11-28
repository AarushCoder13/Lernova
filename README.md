# LEARNOVA (लर्नोवा)

<div align="center">

```
  ██╗     ███████╗ █████╗ ██████╗ ███╗   ██╗ ██████╗ ██╗   ██╗ █████╗ 
  ██║     ██╔════╝██╔══██╗██╔══██╗████╗  ██║██╔═══██╗██║   ██║██╔══██╗
  ██║     █████╗  ███████║██████╔╝██╔██╗ ██║██║   ██║██║   ██║███████║
  ██║     ██╔══╝  ██╔══██║██╔══██╗██║╚██╗██║██║   ██║╚██╗ ██╔╝██╔══██║
  ███████╗███████╗██║  ██║██║  ██║██║ ╚████║╚██████╔╝ ╚████╔╝ ██║  ██║
  ╚══════╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝╚═╝  ╚═══╝ ╚═════╝   ╚═══╝  ╚═╝  ╚═╝
```

### *Learning. Without Limits.*

**Single-Institute Coaching Management & Sovereign In-App Virtual Classroom Cloud**

[![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-Expo%2052-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![WebRTC](https://img.shields.io/badge/WebRTC-LiveKit-FF4F00?style=for-the-badge&logo=webrtc&logoColor=white)](https://livekit.io/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

[Features](#-key-features) • [Classroom Studio](#-in-app-virtual-classroom) • [Architecture](#-monorepo-architecture) • [Getting Started](#-quick-start) • [Database](#-database--supabase-setup) • [Auth Flow](#-authentication--security)

</div>

---

## 📖 Overview

**LEARNOVA** is a high-performance, single-institute learning cloud and coaching management platform. It combines an **In-App Real-Time WebRTC Virtual Classroom**, an interactive **Vector Whiteboard**, a **Gated Teacher Approval Pipeline**, a **5-Level Hierarchical Learning Cloud**, and native **Android & Web parity** into a unified, zero-external-dependency software suite.

Designed specifically for modern coaching academies, tuition centers, and educational institutes who require complete data sovereignty, zero reliance on external meeting platforms (like Zoom or Google Meet), and seamless mobile-to-web synchronization.

---

## 🌟 Key Features

### 🎙️ 1. Zero-Dependency In-App Virtual Classroom
* **Embedded WebRTC Studio**: Low-latency video and audio streaming built directly into the application.
* **Dual-Layout Switching**: Instantly toggle between:
  * **Split Mode**: Camera video feed side-by-side with the digital whiteboard.
  * **Presentation / PiP Mode**: Full-stage whiteboard with a draggable, resizable Picture-in-Picture camera overlay.
* **Hardware Camera Controls**: Switch seamlessly between internal front/back webcams and external high-definition USB document cameras without losing stream context.
* **Interactive Scholar Participation**: Students join live sessions, engage in real-time chat, and raise hands with instant visual faculty alerts.

### 🎨 2. Real-Time Vector Digital Whiteboard
* **Precision Drawing Tools**: Pen with customizable palette and stroke width (2px to 24px), shape vectors (rectangles, ellipses, straight lines), and text callouts.
* **Multi-Page Architecture**: Navigate across unlimited whiteboard pages with independent persistent canvas states.
* **Undo / Redo Stack**: Full undo/redo history with safety confirmation on canvas clear.
* **Live WebRTC Data Synchronization**: Teacher whiteboard strokes broadcast in real-time to all connected scholar viewports.

### 🔒 3. Gated Faculty Approval Pipeline
* **Continuous Server-Side Egress**: When a lecture begins, audio, video, whiteboard strokes, and screenshare are composited and recorded.
* **Confidentiality Gate**: Unapproved recordings are strictly hidden from students.
* **Faculty Review Suite**:
  * Embedded HTML5 video playback preview.
  * Editable lecture title, syllabus chapter assignment, and lesson categorization.
  * Instant PDF handouts and lecture notes attachments.
  * Explicit **"Save Draft"** vs **"Approve & Publish to Students"** actions.

### 📚 4. 5-Level Hierarchical Learning Cloud
Structured curriculum organization tailored for competitive exam batches:
```
Level 1: Course (e.g., JEE Advanced / NEET Mastery)
  └── Level 2: Subject (e.g., Theoretical Physics)
        └── Level 3: Chapter (e.g., Wave Mechanics & Atomic Models)
              └── Level 4: Lesson Topic Folder (e.g., De Broglie Hypothesis)
                    ├── Level 5A: Recorded Lectures (Reorderable, Streamable)
                    └── Level 5B: Downloadable PDF Handouts & Formula Books
```

### 🏛️ 5. Executive Academy Administration
* **Scholar & Faculty Directory**: Onboard, edit, and manage accounts with instant credentials.
* **E.164 Phone Authentication**: Tailored for Indian mobile numbers (`+91`) with automatic normalization and validation.
* **Attendance Management**: Real-time attendance logging with monthly reporting percentages.
* **Fee & Subscription Engine**: Manage membership passes, track fee statuses, and process mock/production Razorpay checkout.

### 📱 6. Native Mobile App (Expo & React Native)
* Complete parity with the web platform on Android and iOS.
* Native gesture support, dark theme UI, and WebRTC streaming.
* Clean empty states and dynamic profile personalization.

---

## 🏛️ Monorepo Architecture

```
LEARNOVA/
├── packages/
│   ├── shared/                      # Domain models, E.164 phone normalizer, formatters
│   │   ├── src/
│   │   │   ├── types/               # Course, Profile, Lecture, Classroom, Recording types
│   │   │   ├── constants/           # Brand tokens, UI constants
│   │   │   └── utils/               # Indian phone regex, currency formatters
│   │   └── package.json
│   │
│   ├── web/                         # React 19 + Vite Web Application
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── classroom/       # VirtualClassroom, DigitalWhiteboard, ApprovalModal
│   │   │   │   ├── Navbar.tsx       # Dynamic institute branding & user greeting
│   │   │   │   └── NamePromptModal.tsx # Interactive personalized onboarding modal
│   │   │   ├── context/
│   │   │   │   └── AuthContext.tsx  # Auth state, master admin & session persistence
│   │   │   ├── lib/
│   │   │   │   ├── livekitService.ts # LiveKit WebRTC client
│   │   │   │   ├── lmsService.ts     # Offline/online synced LMS datastore
│   │   │   │   └── supabaseClient.ts # PostgREST database client
│   │   │   └── pages/
│   │   │       ├── admin/           # Executive Admin Command Center
│   │   │       ├── teacher/         # Faculty Studio & Approval Queue
│   │   │       └── student/         # Scholar Learning Portal
│   │   └── package.json
│   │
│   └── mobile/                      # React Native + Expo Application
│       ├── src/
│       │   ├── context/             # Mobile Auth Context with AsyncStorage
│       │   ├── screens/             # Student, Teacher, Admin & LMS screens
│       │   └── theme/               # Dark navy & electric cyan color system
│       ├── app.json
│       └── package.json
│
└── supabase/
    ├── complete_setup.sql           # All 21 tables (learnova_ prefix) + RLS policies
    └── fix_permissions.sql          # PostgREST grant permissions for anon & authenticated
```

---

## ⚡ Quick Start

### Prerequisites
* **Node.js**: v18.0.0 or higher
* **npm**: v9.0.0 or higher
* **Git**: Installed and configured

### 1. Clone the Repository
```bash
git clone https://github.com/Aarush-Coder/LEARNOVA.git
cd LEARNOVA
```

### 2. Install Monorepo Dependencies
```bash
npm install
```

### 3. Launch Web Application
```bash
cd packages/web
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 4. Launch Mobile Application (Expo)
```bash
cd packages/mobile
npx expo start
```
Scan the QR code using the **Expo Go** app on your physical device or press `a` for Android Emulator.

---

## 🗄️ Database & Supabase Setup

LEARNOVA is engineered to safely co-exist in shared or dedicated PostgreSQL databases using the dedicated `learnova_` table namespace.

### Step 1: Run Table Creation Migration
In your **Supabase Dashboard ➔ SQL Editor**, copy and run the SQL script from:
```
supabase/complete_setup.sql
```
This automatically sets up all 21 tables:
* `learnova_profiles`
* `learnova_courses`
* `learnova_subjects`
* `learnova_chapters`
* `learnova_lessons`
* `learnova_lectures`
* `learnova_classrooms`
* `learnova_classroom_recordings`
* `learnova_attendance`
* `learnova_books`
* `learnova_subscription_plans`
* and associated relational tables with Row Level Security.

### Step 2: Grant PostgREST Permissions
Run the following helper in the Supabase SQL Editor:
```sql
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
```

### Step 3: Configure Environment Variables
Create a `.env` file in `packages/web/` and `packages/mobile/`:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-key
```

---

## 🔐 Authentication & Onboarding

### Master Admin Login
1. On the login screen, enter any mobile number or email.
2. Enter the Master Administrator key:
   ```
   Password: pwadminkop
   ```
3. **Personalized Onboarding Modal**:
   * Upon first login, an interactive modal automatically prompts for:
     * **Your Full Name** (e.g. *Aarush*)
     * **Coaching / Institute Name** (e.g. *LEARNOVA Academy*)
   * Your name and branding are immediately applied to the navbar, dashboard header, and live classroom streams.

### Creating Faculty & Scholar Accounts
1. As Master Admin, navigate to **Admin Dashboard ➔ User Management**.
2. Click **"+ Register New Student"** or **"+ Onboard New Faculty"**.
3. Enter their name, Indian mobile number (`+91`), and assign an initial password.
4. Faculty and students can now log in directly using their phone number and assigned password!

---

## 🎨 Color Palette & Design System

| Role | Hex Code | Visual Preview |
|---|---|---|
| **Deep Space Navy** | `#030712` | ![#030712](https://via.placeholder.com/15/030712/000000?text=+) Primary Background |
| **Glass Navy Panel** | `#0f172a` | ![#0f172a](https://via.placeholder.com/15/0f172a/000000?text=+) Card Surfaces |
| **Electric Blue** | `#2563eb` | ![#2563eb](https://via.placeholder.com/15/2563eb/000000?text=+) Primary Action Accent |
| **Cyan Glow** | `#06b6d4` | ![#06b6d4](https://via.placeholder.com/15/06b6d4/000000?text=+) Live Stream / Whiteboard |
| **Emerald Success** | `#10b981` | ![#10b981](https://via.placeholder.com/15/10b981/000000?text=+) Active / Approved Badges |
| **Amber Warning** | `#f59e0b` | ![#f59e0b](https://via.placeholder.com/15/f59e0b/000000?text=+) Pending Review / Hand Raised |

---

## 🛠️ Verification & Build Commands

* **Web Production Build**:
  ```bash
  cd packages/web && npm run build
  ```
  *(Compiles with zero TypeScript warnings or bundler errors in ~2.5s)*

* **Mobile TypeScript Verification**:
  ```bash
  cd packages/mobile && npx tsc --noEmit
  ```
  *(Passes with 0 type errors)*

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
Made with ❤️ for Educators and Scholars Everywhere.
</div>
