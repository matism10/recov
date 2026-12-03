// Version skew: el cliente abierto pide Server Actions o chunks de un deploy que ya no
// existe. La salida es recargar, pero una sola vez cada 30 s para no entrar en loop.
const KEY = "recov_skew_reload_at";
const WINDOW_MS = 30_000;

const SKEW_PATTERNS = ["Failed to find Server Action", "ChunkLoadError", "Loading chunk"];

export function isSkewError(error: unknown): boolean {
  const text =
    error instanceof Error
      ? `${error.name} ${error.message}`
      : typeof error === "string"
        ? error
        : "";
  return SKEW_PATTERNS.some((p) => text.includes(p));
}

// Recarga la página si no se recargó ya en los últimos 30 s. Devuelve si recargó.
export function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) ?? 0);
    if (Date.now() - last < WINDOW_MS) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    // Sin sessionStorage no hay cómo evitar el loop: mejor no recargar.
    return false;
  }
  window.location.reload();
  return true;
}
