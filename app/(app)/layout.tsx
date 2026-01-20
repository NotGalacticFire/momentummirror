import type { ReactNode } from "react";
import { AppShell } from "@/components/app-shell";
import { FrictionCaptureProvider } from "@/components/friction-capture-provider";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <FrictionCaptureProvider>
      <AppShell>{children}</AppShell>
    </FrictionCaptureProvider>
  );
}
