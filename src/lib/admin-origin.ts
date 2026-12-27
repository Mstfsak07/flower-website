// In standalone deployments the internal listener can differ from the public host.
export function sameAdminOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const url = new URL(request.url);
  const host = request.headers.get("host") ?? url.host;
  if (!origin || request.headers.get("sec-fetch-site") === "cross-site") return false;
  if (origin === url.protocol + "//" + host) return true;
  return origin === process.env.NEXT_PUBLIC_SITE_URL && origin === "https://" + host;
}
