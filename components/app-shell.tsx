"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useFrictionCapture } from "@/components/friction-capture-provider";
import { useMe } from "@/lib/hooks/use-me";
import { DemoButton } from "@/components/demo-button";
import { Info, LogOut, Menu, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/insights", label: "Insights" }
];

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { openCapture } = useFrictionCapture();
  const { user } = useMe();

  return (
    <TooltipProvider>
      <div className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-white/40 bg-white/60 backdrop-blur-xl">
          <div className="container flex items-center justify-between gap-4 py-4">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <motion.div
                  className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-400 via-sky-300 to-amber-200 text-slate-900 shadow-glow"
                  animate={{ rotate: [0, 2, -2, 0] }}
                  transition={{ duration: 6, repeat: Infinity }}
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>
                <div>
                  <p className="font-display text-lg">Momentum Mirror</p>
                  <p className="text-xs text-slate-500">Track friction. Generate momentum.</p>
                </div>
              </div>
              <nav className="hidden items-center gap-2 rounded-full bg-white/70 p-1 text-sm md:flex">
                {navItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "rounded-full px-4 py-2 text-sm font-medium transition",
                        active
                          ? "bg-slate-900 text-white"
                          : "text-slate-600 hover:bg-slate-100"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="inline-flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/70 px-3 py-2 text-xs text-slate-600 md:hidden">
                    <Menu className="h-4 w-4" />
                    Menu
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start">
                  {navItems.map((item) => (
                    <DropdownMenuItem key={item.href} asChild>
                      <Link href={item.href}>{item.label}</Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={openCapture}>
                <Sparkles className="h-4 w-4" />
                Log friction
              </Button>
              <DemoButton variant="secondary" />
              <Tooltip>
                <TooltipTrigger asChild>
                  <button className="hidden rounded-full border border-slate-200/70 bg-white/70 p-2 text-slate-600 transition hover:text-slate-900 md:inline-flex">
                    <Info className="h-4 w-4" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>Log friction → clusters form → micro-interventions reduce restart cost.</TooltipContent>
              </Tooltip>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-full border border-slate-200/70 bg-white/80 px-3 py-2 text-sm text-slate-700">
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white">
                      {(user?.name ?? user?.email ?? "MM").slice(0, 2).toUpperCase()}
                    </span>
                    <span className="hidden text-xs text-slate-500 md:inline">
                      {user?.name ?? user?.email ?? "Guest"}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {user ? (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/api/auth/signin">Switch account</Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/api/auth/signout">
                          <LogOut className="h-4 w-4" />
                          Sign out
                        </Link>
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <DropdownMenuItem asChild>
                      <Link href="/api/auth/signin">Sign in</Link>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </header>
        <main className="container py-10">{children}</main>
      </div>
    </TooltipProvider>
  );
}
