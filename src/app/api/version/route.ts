// Versión del deploy en curso. El cliente la compara con la que trae su bundle
// (NEXT_PUBLIC_BUILD_VERSION) para saber si hay una versión nueva. Sin sesión y sin caché.
export const dynamic = "force-dynamic";

export function GET() {
  const version = process.env.VERCEL_DEPLOYMENT_ID ?? process.env.VERCEL_GIT_COMMIT_SHA ?? "dev";
  return Response.json({ version }, { headers: { "Cache-Control": "no-store" } });
}
