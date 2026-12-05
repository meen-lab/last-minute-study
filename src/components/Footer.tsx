"use client";

import { useEffect, useState } from "react";
import type { RateLimitStatus } from "@/lib/types";

interface ApiStatusResponse {
  connected: boolean;
  mode: "live" | "fallback";
  rateLimit: RateLimitStatus;
}

export function Footer() {
  const [status, setStatus] = useState<ApiStatusResponse | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;

    async function fetchStatus() {
      try {
        const res = await fetch("/api/hint", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Status check failed");
        }
        const data = (await res.json()) as ApiStatusResponse;
        if (active) {
          setStatus(data);
          setError(false);
        }
      } catch {
        if (active) {
          setError(true);
        }
      }
    }

    void fetchStatus();

    function handleRateLimitUpdate(event: Event) {
      const customEvent = event as CustomEvent<RateLimitStatus>;
      if (customEvent.detail) {
        setStatus((prev) =>
          prev
            ? { ...prev, rateLimit: customEvent.detail }
            : {
                connected: false,
                mode: "fallback",
                rateLimit: customEvent.detail,
              }
        );
      }
    }

    window.addEventListener("spm-hint-status-updated", handleRateLimitUpdate);
    return () => {
      active = false;
      window.removeEventListener(
        "spm-hint-status-updated",
        handleRateLimitUpdate
      );
    };
  }, []);

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold text-slate-900">SPM Study Lab</span>
          <span aria-hidden="true">·</span>
          <span>Akses Terbuka / Public Demo (Tanpa Log Masuk)</span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {status ? (
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
              Kuota Sesi: {status.rateLimit.remaining}/{status.rateLimit.limit} petunjuk
            </span>
          ) : null}

          {error ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 font-semibold text-rose-800">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              AI Tutor: Status Unavailable
            </span>
          ) : status === null ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3 py-1 font-medium text-slate-600">
              <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
              AI Tutor: Menyemak status...
            </span>
          ) : status.connected ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-3 py-1 font-semibold text-emerald-900">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              AI Tutor: Live ILMU API Connected
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-amber-50 px-3 py-1 font-semibold text-amber-900">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              AI Tutor: Fallback Mode (Mock Hints)
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}
