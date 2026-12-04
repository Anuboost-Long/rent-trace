const KEY = "renttrace.return-path";
const MAX_AGE_MS = 2 * 60 * 60 * 1000;

export const isLocalPath = (path: unknown): path is string =>
  typeof path === "string" && path.startsWith("/") && !path.startsWith("//");

export const rememberReturnPath = (path: string) => {
  try {
    localStorage.setItem(KEY, JSON.stringify({ path, at: Date.now() }));
  } catch {
    // Storage can be blocked; the redirect in the URL still works for password sign-in.
  }
};

export const takeReturnPath = () => {
  try {
    const raw = localStorage.getItem(KEY);
    localStorage.removeItem(KEY);
    if (!raw) return null;
    const { path, at } = JSON.parse(raw) as { path: unknown; at: number };
    return isLocalPath(path) && Date.now() - at < MAX_AGE_MS ? path : null;
  } catch {
    return null;
  }
};
