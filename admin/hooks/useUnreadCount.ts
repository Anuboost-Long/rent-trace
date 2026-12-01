"use client";
import { handleGetUnreadCount } from "@/api/services/notifications/serve-action";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const POLL_MS = 60_000;

// The number of unread notifications, refreshed on every page change, when the tab
// becomes visible again, and once a minute.
export default function useUnreadCount() {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      if (document.hidden) return;
      const count = await handleGetUnreadCount().catch(() => null);
      if (active && count !== null) setUnread(count);
    };
    refresh();
    const timer = setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [pathname]);

  return unread;
}
