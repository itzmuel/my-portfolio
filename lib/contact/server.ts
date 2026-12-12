import "server-only";
import { createHmac } from "node:crypto";
import { Resend } from "resend";
import { contactRedis, redisKey } from "@/lib/integrations/redis";
import type { ContactConfig } from "@/lib/integrations/config";
import { verifyTurnstile } from "@/lib/security/turnstile";
import type { ContactServiceDependencies } from "./service";

const preliminaryScript = `
local count = redis.call('INCR', KEYS[1])
if count == 1 then redis.call('EXPIRE', KEYS[1], 60) end
if count > 10 then return 0 end
return 1
`;

const reservationScript = `
local existing = redis.call('GET', KEYS[1])
if existing then
  local digest = string.sub(existing, 1, 64)
  if digest ~= ARGV[1] then return 'conflict' end
  return string.sub(existing, 66)
end
local duplicate = redis.call('GET', KEYS[5])
if duplicate then return string.sub(duplicate, 38) end
if tonumber(redis.call('GET', KEYS[2]) or '0') >= 2 or
   tonumber(redis.call('GET', KEYS[3]) or '0') >= 5 or
   tonumber(redis.call('GET', KEYS[4]) or '0') >= 20 then return 'limited' end
redis.call('SET', KEYS[1], ARGV[1] .. ':pending', 'EX', 172800)
redis.call('SET', KEYS[5], ARGV[5] .. ':pending', 'EX', 900)
for i = 2, 4 do
  local count = redis.call('INCR', KEYS[i])
  if count == 1 then redis.call('EXPIRE', KEYS[i], tonumber(ARGV[i])) end
end
return 'reserved'
`;

const statusScript = `
local value = redis.call('GET', KEYS[1])
if not value then return 'missing' end
if string.sub(value, 1, 64) ~= ARGV[1] then return 'conflict' end
return string.sub(value, 66)
`;

const finalizeScript = `
if redis.call('GET', KEYS[1]) == ARGV[1] .. ':pending' then
  redis.call('SET', KEYS[1], ARGV[1] .. ':' .. ARGV[2], 'KEEPTTL')
  if redis.call('GET', KEYS[2]) == ARGV[3] .. ':pending' then
    redis.call('SET', KEYS[2], ARGV[3] .. ':' .. ARGV[2], 'KEEPTTL')
  end
  return 1
end
return 0
`;

export function createContactDependencies(config: ContactConfig, identity: string): ContactServiceDependencies {
  const redis = contactRedis(config);
  const resend = new Resend(config.resendKey);
  const key = (suffix: string) => redisKey(config, suffix);
  const digest = (submission: Parameters<ContactServiceDependencies["reserve"]>[0]) => {
    const { name, email, type, message, company, opportunity, role } = submission;
    const payload = { name, email: email.toLowerCase(), type, message, company, opportunity, role };
    return createHmac("sha256", config.digestSecret).update(identity).update(JSON.stringify(payload)).digest("hex");
  };
  return {
    preliminary: async () => Number(await redis.eval(preliminaryScript, [key(`contact:attempt:${identity}`)], [])) === 1,
    status: async (submission) => {
      const result: unknown = await redis.eval(statusScript, [key(`contact:submission:${submission.submissionId}`)], [digest(submission)]);
      if (result === "missing") return null;
      if (result === "accepted" || result === "conflict" || result === "pending" || result === "failed") return result;
      throw new Error("Unexpected submission status");
    },
    verify: async (token) => (await verifyTurnstile(token, "contact_submission", {
      secret: config.turnstileSecret, digestSecret: config.digestSecret, allowedHostnames: config.hostnames,
    }, {
      now: Date.now,
      fetch,
      claimToken: async (hash, ttl) => (await redis.set(key(`turnstile:${hash}`), "1", { nx: true, ex: ttl })) === "OK",
    })).status,
    reserve: async (submission) => {
      const now = new Date();
      const hour = now.toISOString().slice(0, 13);
      const day = now.toISOString().slice(0, 10);
      const keys = [
        key(`contact:submission:${submission.submissionId}`),
        key(`contact:hour:${identity}:${hour}`),
        key(`contact:day:${identity}:${day}`),
        key(`contact:global:${day}`),
        key(`contact:payload:${digest(submission)}`),
      ];
      const result: unknown = await redis.eval(reservationScript, keys, [digest(submission), 7200, 172800, 172800, submission.submissionId]);
      if (result === "reserved" || result === "accepted" || result === "conflict" || result === "pending" || result === "failed" || result === "limited") return result;
      throw new Error("Unexpected reservation result");
    },
    send: async (submission, html, text) => {
      const send = resend.emails.send({
        from: config.from, to: [config.to], replyTo: submission.email,
        subject: `[Portfolio enquiry] ${submission.type}`, html, text,
      }, { idempotencyKey: `portfolio/${submission.submissionId}` });
      let timeout: ReturnType<typeof setTimeout> | undefined;
      try {
        const result = await Promise.race([
          send,
          new Promise<never>((_, reject) => { timeout = setTimeout(() => reject(new Error("Timed out")), 8_000); }),
        ]);
        if (result.error) {
          return result.error.statusCode === 400 || result.error.statusCode === 422 ? "failed" : "uncertain";
        }
        return typeof result.data?.id === "string" && result.data.id.trim() ? "accepted" : "uncertain";
      } catch {
        return "uncertain";
      } finally {
        if (timeout) clearTimeout(timeout);
      }
    },
    markResult: async (submission, outcome) => {
      const result: unknown = await redis.eval(finalizeScript, [key(`contact:submission:${submission.submissionId}`), key(`contact:payload:${digest(submission)}`)], [digest(submission), outcome, submission.submissionId]);
      if (Number(result) !== 1) throw new Error("Could not finalize submission");
    },
  };
}
