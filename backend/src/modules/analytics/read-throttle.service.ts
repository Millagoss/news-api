/** Without Redis, we always allow tracking. Re-enable when REDIS_URL is added. */
export async function shouldTrackRead(_input: {
  articleId: string;
  userId: string | null;
  ip: string;
  userAgent: string;
}): Promise<boolean> {
  return true;
}
