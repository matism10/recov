import type { NextConfig } from "next";

// Identifica el deploy. En Vercel lo pone la plataforma; el cliente lo compara con
// /api/version para detectar que hay una versión nueva (version skew).
const buildVersion = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "dev";

const nextConfig: NextConfig = {
  // Etiqueta los assets y las navegaciones con el deploy: ante un desajuste, Next hace
  // una navegación completa en vez de pedir Server Actions que ya no existen.
  deploymentId: process.env.VERCEL_DEPLOYMENT_ID,
  env: { NEXT_PUBLIC_BUILD_VERSION: buildVersion },
  experimental: {
    // Una pantalla ya visitada se vuelve a mostrar al instante durante 30 s, sin otro
    // viaje al servidor (por defecto, 0: cada vuelta la pedía de nuevo). Las acciones
    // que guardan llaman a revalidatePath o cambian cookies, y eso vacía este caché.
    staleTimes: {
      dynamic: 30,
    },
  },
};

export default nextConfig;
