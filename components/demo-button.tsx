"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { loadDemo } from "@/lib/api";
import { toast } from "sonner";
import { Sparkles } from "lucide-react";

export function DemoButton({ variant = "secondary" }: { variant?: "secondary" | "outline" }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    try {
      const result = await loadDemo();
      setLoading(false);
      toast.success("Demo data loaded", {
        description: `Inserted ${result.inserted} new friction logs.`
      });
    } catch (error) {
      setLoading(false);
      toast.error(error instanceof Error ? error.message : "Unable to load demo data");
      return;
    }
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("momentum:refresh"));
    }
  }

  return (
    <Button variant={variant} onClick={handleClick} disabled={loading}>
      <Sparkles className="h-4 w-4" />
      {loading ? "Loading demo..." : "Load demo"}
    </Button>
  );
}
