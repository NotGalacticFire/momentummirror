"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { FrictionCaptureModal } from "./friction-capture-modal";

type FrictionCaptureContextValue = {
  openCapture: () => void;
};

const FrictionCaptureContext = createContext<FrictionCaptureContextValue | null>(null);

export function FrictionCaptureProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const isCommandK = (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k";
      if (isCommandK) {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  const value = useMemo(() => ({ openCapture: () => setOpen(true) }), []);

  return (
    <FrictionCaptureContext.Provider value={value}>
      {children}
      <FrictionCaptureModal open={open} onOpenChange={setOpen} />
    </FrictionCaptureContext.Provider>
  );
}

export function useFrictionCapture() {
  const context = useContext(FrictionCaptureContext);
  if (!context) {
    throw new Error("useFrictionCapture must be used within FrictionCaptureProvider");
  }
  return context;
}
