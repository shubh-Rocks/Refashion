import { randomUUID } from "crypto";
import redis from "../configs/redis.js";
import { REDIS_KEYS, REDIS_TTL } from "./wallet.constants.js";
import { ApiError } from "./ApiError.js";

const RELEASE_SCRIPT = `
if redis.call("get", KEYS[1]) == ARGV[1] then 
return redis.call("del",KEYS[1])
else return 0 
end`;

export async function acquireLock(key, ttlSeconds) {
  const token = randomUUID();
  const result = await redis.set(key, token, "EX", ttlSeconds, "NX");
  return result === "OK" ? token : null;
}

export async function releaseLock(key, token) {
  await redis.eval(RELEASE_SCRIPT, 1, key, token);
}

export async function withLock(key, ttlSeconds, fn) {
  const token = await acquireLock(key, ttlSeconds);
  if (!token) {
    throw new ApiError(401, "Request already in progress, please verify it ");
  }
  try {
    return await fn();
  } finally {
    await releaseLock(key, token);
  }
}

// webhook dedupe

export async function markEventProcessing(eventId) {
  try {
    const result = await redis.set(
      REDIS_KEYS.webhookEvent(eventId),
      "1",
      "EX",
      REDIS_TTL.WEBHOOK_EVENT_SECONDS,
      "NX",
    );

    return result == "OK";
  } catch (err) {
    console.error("redis dedupe failed, falling back to DB:", err.message);
    return true;
  }
}

export async function clearEventMark(eventId) {
  try {
    await redis.del(REDIS_KEYS.webhookEvent(eventId));
  } catch (err) {
    console.error("failed to clear event mark", err.message);
  }
}
