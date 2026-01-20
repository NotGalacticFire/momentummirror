"use client";

import { useCallback, useEffect, useState } from "react";
import type { DashboardData } from "../api";
import { getDashboard } from "../api";

export function useDashboardData() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setError(null);
      setIsLoading(true);
      const response = await getDashboard();
      setData(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    function handleRefresh() {
      refresh();
    }

    if (typeof window === "undefined") {
      return undefined;
    }

    window.addEventListener("momentum:refresh", handleRefresh);
    return () => window.removeEventListener("momentum:refresh", handleRefresh);
  }, [refresh]);

  return { data, setData, isLoading, error, refresh };
}
