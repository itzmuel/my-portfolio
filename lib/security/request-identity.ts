import "server-only";
import { ipAddress } from "@vercel/functions";
import { createHmac } from "node:crypto";
import { isIP } from "node:net";

export function requestIdentity(request: Request, secret: string): string {
  const address = process.env.VERCEL === "1" ? ipAddress(request) : undefined;
  const identity = address && isIP(address) ? address.toLowerCase() : "shared-unidentified";
  return createHmac("sha256", secret).update(`contact:${identity}`).digest("hex");
}
