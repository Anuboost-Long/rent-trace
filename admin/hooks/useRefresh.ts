"use client";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

/** Refreshes the page's server data and reports when that is still running. */
const useRefresh = () => {
  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const refresh = () => startRefresh(() => router.refresh());
  return { refreshing, refresh };
};

export default useRefresh;
