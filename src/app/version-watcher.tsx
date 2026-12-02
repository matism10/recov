"use client";

import { useEffect, useRef, useState } from "react";
import { isSkewError, reloadOnce } from "@/lib/version-skew";

const CHECK_EVERY_MS = 5 * 60_000;
const BUILD_VERSION = process.env.NEXT_PUBLIC_BUILD_VERSION ?? "dev";

// Detecta que hay un deploy nuevo y recarga la app (version skew). Si la persona está
// escribiendo algo sin guardar, solo avisa. También recarga ante errores de Server
// Action o de chunks que ya no existen.
export function VersionWatcher() {
  const [outdated, setOutdated] = useState(false);
  const dirty = useRef(new Set<Element>());

  useEffect(() => {
    // Campos tocados y aún no enviados: cuentan como "cambios sin guardar".
    const onInput = (e: Event) => {
      if (e.target instanceof Element) dirty.current.add(e.target.closest("form") ?? e.target);
    };
    const onSubmit = (e: Event) => {
      if (e.target instanceof Element) dirty.current.delete(e.target);
    };
    const hasUnsaved = () => {
      for (const el of dirty.current) {
        if (el.isConnected) return true;
        dirty.current.delete(el);
      }
      return false;
    };

    let checking = false;
    const check = async () => {
      if (checking || document.visibilityState !== "visible" || BUILD_VERSION === "dev") return;
      checking = true;
      try {
        const res = await fetch("/api/version", { cache: "no-store" });
        if (!res.ok) return;
        const { version } = (await res.json()) as { version?: string };
        if (!version || version === BUILD_VERSION) return;
        if (hasUnsaved()) setOutdated(true);
        else if (!reloadOnce()) setOutdated(true);
      } catch {
        // Sin conexión o respuesta rara: no se hace nada (nunca recargar por esto).
      } finally {
        checking = false;
      }
    };

    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    const onError = (e: ErrorEvent) => {
      if (isSkewError(e.error ?? e.message)) reloadOnce();
    };
    const onRejection = (e: PromiseRejectionEvent) => {
      if (isSkewError(e.reason)) reloadOnce();
    };

    document.addEventListener("input", onInput, true);
    document.addEventListener("submit", onSubmit, true);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    const timer = window.setInterval(() => void check(), CHECK_EVERY_MS);
    return () => {
      document.removeEventListener("input", onInput, true);
      document.removeEventListener("submit", onSubmit, true);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
      window.clearInterval(timer);
    };
  }, []);

  if (!outdated) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-20 z-50 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 shadow-lg lg:bottom-6"
    >
      <span>Hay una versión nueva de Recov</span>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="shrink-0 font-semibold text-sky-600 hover:text-sky-700"
      >
        Actualizar
      </button>
    </div>
  );
}
