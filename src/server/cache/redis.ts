import Redis from "ioredis";

let redisClient: Redis | null = null;

export function getRedis(): Redis | null {
  if (typeof window !== "undefined") return null;
  if (!process.env.REDIS_URL) return null;

  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      maxRetriesPerRequest: 1,
      enableReadyCheck: false,
    });
    redisClient.on("error", () => {
      // Errors are handled per-operation so Redis outage never crashes requests.
    });
  }
  return redisClient;
}

export async function getCachedJson<T>(key: string): Promise<T | null> {
  const client = getRedis();
  if (!client) return null;
  try {
    const raw = await client.get(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function setCachedJson(
  key: string,
  value: unknown,
  ttlSeconds: number
): Promise<void> {
  const client = getRedis();
  if (!client) return;
  try {
    await client.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch {
    // Ignore cache write errors
  }
}

export async function checkRateLimit(
  ip: string,
  limit = 60,
  windowSeconds = 60
): Promise<{ allowed: boolean; remaining: number }> {
  const client = getRedis();
  if (!client) return { allowed: true, remaining: limit };
  const key = `rl:${ip}:${Math.floor(Date.now() / (windowSeconds * 1000))}`;
  try {
    const count = await client.incr(key);
    if (count === 1) {
      await client.expire(key, windowSeconds);
    }
    return {
      allowed: count <= limit,
      remaining: Math.max(0, limit - count),
    };
  } catch {
    return { allowed: true, remaining: limit };
  }
}
