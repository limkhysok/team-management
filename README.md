# Team Management App - Firebase Studio

I built a full-stack team management app using **Next.js 15**, **TypeScript**, and **Firebase** — a comprehensive project that covers everything from real-time databases to role-based access control. 

This app features a drag-and-drop Kanban board, real-time updates powered by Firestore live sync, user authentication, role-based access for admins and members, a team invite system, and a dashboard with analytics.

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

---

## 🗂️ WHAT'S IN THE PROJECT

*   **Drag-and-drop Kanban board**: Seamlessly move tasks between To Do, In Progress, In Review, and Done.
*   **Firebase Authentication**: Secure login with Google OAuth.
*   **Firestore Real-time Sync**: Live data updates across all clients instantly.
*   **Role-based Access Control (RBAC)**: Distinct permissions for Admins vs. Members.
*   **Team Invite System**: Effortlessly bring your colleagues on board.
*   **Dashboard & Analytics**: Visualize project health and team productivity at a glance.
*   **Modern Tech Stack**: Built with Next.js 15 App Router and Type-safe development.

---

## 🛠️ TECH STACK

*   **Frontend**: [Next.js 15](https://nextjs.org/) (App Router), React 18
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Database/Backend**: [Firebase Firestore](https://firebase.google.com/docs/firestore)
*   **Authentication**: [Firebase Auth](https://firebase.google.com/docs/auth)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [Radix UI](https://www.radix-ui.com/) & [shadcn/ui](https://ui.shadcn.com/)
*   **Animations**: [tailwindcss-animate](https://www.npmjs.com/package/tailwindcss-animate)
*   **Data Viz**: [Recharts](https://recharts.org/)

---

## 🚀 GETTING STARTED

### 1. Clone the repo
```bash
git clone https://github.com/limkhysok/team-management.git
cd team-management
npm install
```

### 2. Set up Firebase
Create a `.env.local` file in the root and add your Firebase configuration:
```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 3. Run locally
```bash
npm run dev
```
Open [http://localhost:9002](http://localhost:9002) to see the result.

---

## ⏱️ PROJECT WALKTHROUGH
*   **Intro & Demo**: High-level overview of the application.
*   **Project Structure**: Walkthrough of the Next.js 15 folder structure.
*   **Authentication Setup**: How Google OAuth is integrated with Firebase.
*   **Firestore Data Model**: Designing the schema for projects, tasks, and members.
*   **Kanban Logic**: Implementing drag-and-drop and state management.
*   **RBAC Logic**: Handling permissions and security.
*   **Real-time Sync**: Demonstrating live updates across multiple devices.
*   **Dashboard & Analytics**: Building the visual overview.

---

## 🙌 SUPPORT & CONTRIBUTIONS
Leave a ⭐ on the repo if you found it useful — it genuinely helps other devs find the project!

*   **Author**: [Limkhi](https://github.com/soklimkhy)
*   **Contact**: soklimkhy@gmail.com

#nextjs #typescript #firebase #webdevelopment #portfolioproject #kanban #fullstack #firestore #reactjs #nextjs15
