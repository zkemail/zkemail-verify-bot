/**
 * Discord usernames are stored as the lowercase canonical form post-2023.
 * Pull it from the interaction's user.username (NOT displayName / nickname).
 */
export function getCanonicalDiscordUsername(username: string): string {
  return username.trim().toLowerCase();
}

const ENS_NAME_RE = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/;

export function normalizeEnsName(raw: string): string | null {
  const trimmed = raw.trim().toLowerCase();
  if (!ENS_NAME_RE.test(trimmed)) return null;
  if (!trimmed.includes(".")) return null;
  return trimmed;
}
