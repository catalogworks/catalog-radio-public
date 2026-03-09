// Utils
import { Redis } from "@upstash/redis";

const HOST = process.env.PREVIEW_REDIS_HOST;
const PASSWORD = process.env.PREVIEW_REDIS_PASSWORD;

export const previewRedis = new Redis({
  url: `https://${HOST}`,
  token: PASSWORD,
});
