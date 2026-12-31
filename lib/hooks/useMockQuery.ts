"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { MockRequestOptions } from "@/lib/api";

export type DemoState = "normal" | "empty" | "error" | "slow";

export function normalizeDemoState(value: string | null): DemoState {
  return value === "empty" || value === "error" || value === "slow" ? value : "normal";
}

/** Reads ?demo=empty|error|slow so loading, empty and error states can be previewed. */
export function useDemoState(): DemoState {
  const params = useSearchParams();
  return normalizeDemoState(params.get("demo"));
}

/**
 * Runs an async mock API function and tracks loading / data / error.
 * `key` should change whenever the query inputs change (e.g. a route param).
 */
export function useMockQuery<T>(
  loader: (opts: MockRequestOptions) => Promise<T>,
  key = "default",
) {
  const demo = useDemoState();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [nonce, setNonce] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  const options = useMemo<MockRequestOptions>(
    () => ({
      empty: demo === "empty",
      fail: demo === "error",
      delayMs: demo === "slow" ? 2400 : undefined,
    }),
    [demo],
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    loaderRef
      .current(options)
      .then((result) => {
        if (!active) return;
        setData(result);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err : new Error("Something went wrong."));
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [options, nonce, key]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { data, loading, error, reload, demo, setData };
}
