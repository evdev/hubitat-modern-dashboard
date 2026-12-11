// Shared preview-server auth helper for the verify scripts.
// The mock dashboard password is off by default (matching a fresh hub install),
// so a test must ask whether a session is needed before trying to unlock.

export const MOCK_DASH_PASSWORD = "dashpass";

/**
 * Unlock the preview server when it requires a password.
 * @returns {Promise<string>} a `dash_session=...` query fragment, or "" when the
 *   dashboard is open (no password configured).
 */
export async function unlockPreview(port) {
  const base = `http://127.0.0.1:${port}`;
  const statusRes = await fetch(`${base}/auth/status`);
  if (!statusRes.ok) throw new Error("auth status failed: HTTP " + statusRes.status);
  const status = await statusRes.json();
  if (status.required !== true) return "";

  const res = await fetch(`${base}/auth/unlock`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ password: MOCK_DASH_PASSWORD }),
  });
  if (!res.ok) throw new Error("auth unlock failed: HTTP " + res.status);
  const data = await res.json();
  if (!data.session) throw new Error("auth unlock missing session");
  return "dash_session=" + encodeURIComponent(data.session);
}
