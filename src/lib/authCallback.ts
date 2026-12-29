// Keeps the page a guest was sent to sign in from (?callbackUrl=) across the sign-up flow
// (sign-in → sign-up → role → verify OTP), so a new account lands back there once signed in.

const KEY = "authCallbackUrl";

// only same-site paths, never "//host" or absolute URLs
export const isSafePath = (url: string | null | undefined): url is string =>
  !!url && url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\") &&
  !/[\t\r\n]/.test(url); // browsers drop these, turning "/<tab>/host" into "//host"

// saves the path, or clears an old one when there is none (or it isn't a safe path)
export function saveAuthCallback(url: string | null | undefined) {
  if (typeof window === "undefined") return;
  if (isSafePath(url)) sessionStorage.setItem(KEY, url);
  else sessionStorage.removeItem(KEY);
}

// reads and clears the saved path
export function takeAuthCallback(): string | null {
  if (typeof window === "undefined") return null;
  const url = sessionStorage.getItem(KEY);
  sessionStorage.removeItem(KEY);
  return isSafePath(url) ? url : null;
}
