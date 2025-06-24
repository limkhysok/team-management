'use client';

import type { Metadata } from 'next';
import './globals.css';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { AuthProvider } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { ProjectSidebar } from '@/components/project-sidebar';
import { MarketingHeader } from '@/components/marketing-header';

// Note: Metadata is not supported in client components.
// We can move it to a sub-layout if needed.
// export const metadata: Metadata = {
//   title: 'ProjectManager',
//   description: 'A collaborative Project Management App',
// };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  
  const appRoutes = ['/dashboard', '/project', '/profile', '/settings'];
  const isAppPage = appRoutes.some(route => pathname.startsWith(route));
  const isLoginPage = pathname === '/login';

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>ProjectManager</title>
        <meta name="description" content="A collaborative Project Management App" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <AuthProvider>
            {isAppPage ? (
               <SidebarProvider>
                 <div className="flex min-h-screen w-full">
                    <ProjectSidebar />
                    <SidebarInset>
                      {children}
                    </SidebarInset>
                  </div>
               </SidebarProvider>
            ) : isLoginPage ? (
              children
            ) : (
              <>
                <MarketingHeader />
                <main>{children}</main>
              </>
            )}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
