'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Search, Compass, Box, Zap, Type, Palette, Sparkles, MessageSquare } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: 'Home', href: '/', icon: Home },
  { name: 'Search', href: '/search', icon: Search },
  { name: 'Recommendations', href: '/recommendations', icon: Compass },
  { name: 'Prompt Generator', href: '/prompt', icon: MessageSquare },
  { name: 'Components', href: '/components', icon: Box },
  { name: 'Animations', href: '/animations', icon: Zap },
  { name: 'Typography', href: '/typography', icon: Type },
  { name: 'Colors', href: '/colors', icon: Palette },
  { name: 'Inspiration', href: '/inspiration', icon: Sparkles },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 border-r border-border h-screen sticky top-0 flex flex-col bg-background">
      <div className="p-6">
        <h1 className="text-xl font-bold tracking-tight">UI Architect<span className="text-blue-500">.ai</span></h1>
        <p className="text-xs text-muted-foreground mt-1">Design Intelligence</p>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-secondary text-secondary-foreground" 
                  : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
              )}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="bg-secondary/50 rounded-lg p-4 text-center">
          <p className="text-xs font-medium">Pro Plan</p>
          <p className="text-[10px] text-muted-foreground mt-1 mb-3">Unlock all agents & API access.</p>
          <button className="w-full text-xs bg-primary text-primary-foreground py-1.5 rounded-md font-medium hover:opacity-90 transition-opacity">
            Upgrade
          </button>
        </div>
      </div>
    </div>
  );
}
