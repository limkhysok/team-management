'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

export function ThemeToggle() {
  const { setTheme, theme } = useTheme();

  return (
    <>
        <DropdownMenuItem onClick={() => setTheme('light')}>
          <Sun className="mr-2 h-4 w-4" />
          <span>Light</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('dark')}>
          <Moon className="mr-2 h-4 w-4" />
          <span>Dark</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setTheme('system')}>
          <Sun className="mr-2 h-4 w-4" />
          <span>System</span>
        </DropdownMenuItem>
    </>
  );
}

export function ThemeToggleButton() {
    const { setTheme, theme } = useTheme()
    const [_, startTransition] = React.useTransition()

    return (
        <Button
            variant="outline"
            size="icon"
            onClick={() => {
                startTransition(() => {
                    setTheme(theme === "light" ? "dark" : "light")
                })
            }}
        >
            {!theme ? null : theme === "dark" ? (
                <Moon className="transition-all" />
            ) : (
                <Sun className="transition-all" />
            )}
            <span className="sr-only">Toggle theme</span>
        </Button>
    )
}
