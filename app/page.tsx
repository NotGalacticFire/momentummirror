"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DemoButton } from "@/components/demo-button";
import { useMe } from "@/lib/hooks/use-me";
import { Sparkles, ArrowRight } from "lucide-react";

export default function HomePage() {
  const { user, loading } = useMe();

  return (
    <main className="relative overflow-hidden">
      <div className="container flex min-h-screen flex-col justify-center gap-16 py-20">
        <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/70 px-4 py-2 text-xs text-slate-600">
              <Sparkles className="h-4 w-4 text-teal-500" />
              Mirror your friction into momentum
            </div>
            <h1 className="font-display text-4xl leading-tight text-slate-900 md:text-5xl">
              Track friction.
              <br />
              Generate momentum.
            </h1>
            <p className="max-w-xl text-lg text-slate-600">
              Momentum Mirror captures the tiny points of resistance that derail focus, clusters the
              patterns, and serves micro-interventions you can finish in under 60 seconds.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button asChild variant="accent" size="lg">
                <Link href="/dashboard">
                  Open Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <DemoButton variant="secondary" />
              {!loading && !user && (
                <Button asChild variant="outline">
                  <Link href="/api/auth/signin">Sign in</Link>
                </Button>
              )}
            </div>
            <div className="flex items-center gap-6 text-sm text-slate-500">
              <span>AI-backed clustering</span>
              <span>Micro-actions</span>
              <span>Momentum score</span>
            </div>
          </div>
          <motion.div
            className="relative rounded-[32px] border border-white/70 bg-white/60 p-6 shadow-soft backdrop-blur-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-teal-200/40 blur-2xl" />
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Momentum score</p>
                  <p className="font-display text-3xl">72</p>
                </div>
                <div className="rounded-full bg-slate-900 px-3 py-1 text-xs text-white">+6 today</div>
              </div>
              <div className="grid gap-3">
                <div className="rounded-2xl border border-white/70 bg-white/80 p-4">
                  <p className="text-xs text-slate-400">Next best action</p>
                  <p className="mt-2 text-sm text-slate-700">
                    Write a 3-bullet definition of done. No full sentences.
                  </p>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-white/70 bg-white/80 p-4">
                    <p className="text-xs text-slate-400">Dominant cluster</p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">Unclear Next Step</p>
                  </div>
                  <div className="rounded-2xl border border-white/70 bg-white/80 p-4">
                    <p className="text-xs text-slate-400">Streak</p>
                    <p className="mt-2 text-2xl font-display text-slate-900">4 days</p>
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 p-4">
                <div className="grid grid-cols-8 gap-2">
                  {Array.from({ length: 32 }).map((_, index) => (
                    <div
                      key={index}
                      className="h-4 rounded-lg"
                      style={{
                        background: `linear-gradient(135deg, rgba(45,212,191,${0.1 + (index % 5) * 0.08}), rgba(125,211,252,0.15))`
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
