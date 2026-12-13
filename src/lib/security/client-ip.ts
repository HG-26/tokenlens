
import { isIP } from "node:net";

export function getClientIp(request: Request): string | null {
  const ip = request.headers.get("x-real-ip")?.trim();

  if (ip && isIP(ip) !== 0) {
    return ip;
  }

  // Local development fallback only.
  if (process.env.NODE_ENV !== "production") {
    return "127.0.0.1";
  }

  return null;
}
