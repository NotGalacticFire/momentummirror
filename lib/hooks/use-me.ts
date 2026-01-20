"use client";

import { useEffect, useState } from "react";
import type { UserInfo } from "../api";
import { getMe } from "../api";

export function useMe() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getMe()
      .then((result) => {
        if (active) {
          setUser(result);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  return { user, loading };
}
