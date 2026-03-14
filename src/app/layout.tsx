'use client';

import './globals.css';
import { ThemeProvider } from '@/components/providers/theme-provider';
import { AuthProvider } from '@/context/auth-context';
import { Toaster } from '@/components/ui/toaster';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import { usePathname } from 'next/navigation';
import { ProjectSidebar } from '@/components/project-sidebar';
import { MarketingHeader } from '@/components/marketing-header';
import { useState, useEffect } from 'react';
import { Icons } from '@/components/icons';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const appRoutes = ['/dashboard', '/project', '/profile', '/settings'];
  const isAppPage = pathname ? appRoutes.some(route => pathname.startsWith(route)) : false;
  const isLoginPage = pathname === '/login';

  const renderLayout = () => {
    if (isAppPage) {
      return (
         <SidebarProvider>
           <div className="flex min-h-screen w-full">
              <ProjectSidebar />
              <SidebarInset>
                {children}
              </SidebarInset>
            </div>
         </SidebarProvider>
      )
    }
    
    if (isLoginPage) {
      return children;
    }

    return (
      <>
        <MarketingHeader />
        <main>{children}</main>
      </>
    );
  }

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
            {mounted ? renderLayout() : (
               <div className="flex h-screen w-full items-center justify-center">
                 <Icons.Spinner className="h-8 w-8 animate-spin" />
               </div>
            )}
            <Toaster />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
