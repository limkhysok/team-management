
'use client'

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, type ReactNode } from "react"
import { useAuth } from "@/hooks/use-auth"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Icons } from "@/components/icons"
import { Menu } from "lucide-react"
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet"
import { UserNav } from "./user-nav"

export function MarketingHeader() {
  const pathname = usePathname()
  const { user, loading } = useAuth()
  const [isMenuOpen, setMenuOpen] = useState(false)

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Us' },
    { href: '/pricing', label: 'Pricing' },
  ]
  
  const renderAuthButtons = (): ReactNode => {
    if (loading) {
      return <div className="h-10 w-24 rounded-md bg-muted animate-pulse" />;
    }
    if (user) {
      return <UserNav />;
    }
    return (
      <Button asChild>
        <Link href="/login">Login</Link>
      </Button>
    );
  };
  
  const renderMobileAuthButtons = (): ReactNode => {
    if (loading) {
        return <div className="h-10 w-full rounded-md bg-muted animate-pulse" />;
    }
    if (user) {
        return (
            <Button asChild className="w-full">
                <Link href="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</Link>
            </Button>
        );
    }
    return (
        <Button asChild className="w-full">
            <Link href="/login" onClick={() => setMenuOpen(false)}>Login</Link>
        </Button>
    );
  };


  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6 md:gap-10">
            <Link href="/" className="flex items-center space-x-2">
                <Icons.Logo className="h-6 w-6" />
                <span className="hidden font-bold sm:inline-block">ProjectManager</span>
            </Link>
            <nav className="hidden items-center gap-6 text-sm md:flex">
              {navLinks.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "transition-colors hover:text-foreground/80",
                    pathname === link.href ? "text-foreground" : "text-foreground/60"
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
        </div>
        
        {/* Desktop Auth Button */}
        <div className="hidden items-center gap-2 md:flex">
          {renderAuthButtons()}
        </div>

        {/* Mobile Menu */}
        <div className="md:hidden">
            <Sheet open={isMenuOpen} onOpenChange={setMenuOpen}>
                <SheetTrigger asChild>
                    <Button variant="ghost" size="icon">
                        <Menu className="h-6 w-6" />
                        <span className="sr-only">Open menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-full sm:w-3/4 p-0">
                    <SheetTitle className="sr-only">Mobile Menu</SheetTitle>
                    <div className="flex flex-col h-full">
                        <div className="p-4 border-b">
                            <Link href="/" className="flex items-center space-x-2" onClick={() => setMenuOpen(false)}>
                                <Icons.Logo className="h-6 w-6" />
                                <span className="font-bold">ProjectManager</span>
                            </Link>
                        </div>
                        <nav className="flex flex-col items-start gap-2 p-4 flex-grow">
                        {navLinks.map(link => (
                            <Link
                                key={link.href}
                                href={link.href}
                                onClick={() => setMenuOpen(false)}
                                className={cn(
                                    "w-full text-left rounded-md p-2 text-lg font-medium transition-colors hover:bg-accent",
                                    pathname === link.href ? "bg-accent text-accent-foreground" : "text-muted-foreground"
                                )}
                            >
                                {link.label}
                            </Link>
                        ))}
                        </nav>
                        <div className="border-t p-4">
                          {renderMobileAuthButtons()}
                        </div>
                    </div>
                </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  )
}
