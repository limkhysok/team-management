# Firebase Studio - Project Management Platform

Firebase Studio is a high-performance, full-stack project management platform built with Next.js 15 and Firebase. Designed for modern teams, it provides a seamless experience for managing projects, collaborating in real-time, and tracking progress with ease.

## 🚀 Key Features

*   **Flexible Project Views**: Organize your work using Kanban boards, list views, and interactive timelines.
*   **Real-time Collaboration**: Work together with your team, assign tasks, and communicate instantly.
*   **Dynamic Dashboards**: Visualize project health and milestones with integrated charts and analytics.
*   **Secure Authentication**: Robust user management powered by Firebase Authentication.
*   **Customizable Workflows**: Adapt the platform to your team's specific needs with custom roles and labels.

## 🛠️ Technology Stack

*   **Framework**: [Next.js 15](https://nextjs.org/) (App Router, TypeScript)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **UI Components**: [Radix UI](https://www.radix-ui.com/) & [shadcn/ui](https://ui.shadcn.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Backend & Database**: [Firebase](https://firebase.google.com/) (Auth, Firestore, Hosting)
*   **Data Visualization**: [Recharts](https://recharts.org/)
*   **Form Management**: [React Hook Form](https://react-hook-form.com/) & [Zod](https://zod.dev/)

## 📦 Getting Started

### Prerequisites

*   Node.js 18+
*   Firebase account and project

### Installation

1.  **Clone the repository**:
    ```bash
    git clone https://github.com/yourusername/firebase-studio.git
    cd firebase-studio
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Set up environment variables**:
    Create a `.env.local` file and add your Firebase configuration:
    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
    NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
    # ... other firebase config
    ```

4.  **Run the development server**:
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) to see the result.

## 📄 License

This project is licensed under the MIT License.

