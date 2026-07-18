/** Shared throttle so notification unread count is not fetched in a tight loop */
let lastUnreadFetchAt = 0;
let unreadInFlight: Promise<number | null> | null = null;

const MIN_GAP_MS = 30_000;

export async function fetchUnreadNotificationCount(
  force = false
): Promise<number | null> {
  const now = Date.now();
  if (!force && now - lastUnreadFetchAt < MIN_GAP_MS) {
    return null;
  }

  if (unreadInFlight) {
    return unreadInFlight;
  }

  unreadInFlight = (async () => {
    try {
      const res = await fetch("/api/notifications/unread-count", {
        credentials: "include",
      });
      if (!res.ok) return null;
      const j = (await res.json()) as { unread?: number };
      if (typeof j.unread === "number") {
        lastUnreadFetchAt = Date.now();
        return j.unread;
      }
      return null;
    } catch {
      return null;
    } finally {
      unreadInFlight = null;
    }
  })();

  return unreadInFlight;
}
