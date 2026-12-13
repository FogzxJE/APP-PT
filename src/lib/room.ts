import type { ParticipantIdentity, UserRole } from "@/types/classroom";

const ADJECTIVES = [
  "sunny",
  "bright",
  "happy",
  "clever",
  "calm",
  "kind",
  "brave",
  "swift",
  "warm",
  "clear",
  "keen",
  "bold",
];

const NOUNS = [
  "owl",
  "fox",
  "panda",
  "otter",
  "koala",
  "robin",
  "tiger",
  "whale",
  "bunny",
  "eagle",
  "dolphin",
  "falcon",
];

const ALPHANUM = "23456789abcdefghjkmnpqrstuvwxyz";

function randomInt(max: number): number {
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/**
 * Generates a memorable, URL-safe, kid-friendly classroom ID (e.g. "bright-owl-4k9p").
 */
export function generateRoomId(): string {
  const adj = ADJECTIVES[randomInt(ADJECTIVES.length)];
  const noun = NOUNS[randomInt(NOUNS.length)];
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += ALPHANUM[randomInt(ALPHANUM.length)];
  }
  return `${adj}-${noun}-${suffix}`;
}

/**
 * Sanitizes a raw room identifier segment to safe URL characters.
 */
export function sanitizeRoomId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

/**
 * Parses either a bare Room ID ("sunny-owl-4k9p") or a full/partial URL
 * ("https://app.example.com/room/sunny-owl-4k9p?role=student") into a clean roomId.
 */
export function parseRoomInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Handle full URLs or paths containing /room/<id>
  const roomPathMatch = trimmed.match(/\/room\/([^/?#]+)/i);
  if (roomPathMatch?.[1]) {
    const cleaned = sanitizeRoomId(decodeURIComponent(roomPathMatch[1]));
    return cleaned || null;
  }

  // Handle protocol-less host/path strings or bare IDs
  try {
    if (/^https?:\/\//i.test(trimmed)) {
      const url = new URL(trimmed);
      const parts = url.pathname.split("/").filter(Boolean);
      const roomIdx = parts.findIndex((p) => p.toLowerCase() === "room");
      const candidate =
        roomIdx >= 0 && parts[roomIdx + 1]
          ? parts[roomIdx + 1]
          : parts[parts.length - 1] ?? "";
      const cleaned = sanitizeRoomId(decodeURIComponent(candidate));
      return cleaned || null;
    }
  } catch {
    // Fall through to bare room ID sanitization
  }

  const cleaned = sanitizeRoomId(trimmed);
  return cleaned || null;
}

export function normalizeRole(raw: string | null | undefined): UserRole {
  return raw?.toLowerCase() === "teacher" ? "teacher" : "student";
}

export function createParticipantId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `user-${Date.now().toString(36)}-${randomInt(100000).toString(36)}`;
}

function getStorageKey(roomId: string): string {
  return `brightboard:room:${roomId}:participant`;
}

export function saveParticipantToSession(
  roomId: string,
  participant: ParticipantIdentity
): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(
      getStorageKey(roomId),
      JSON.stringify(participant)
    );
  } catch {
    // Ignore storage quota or private browsing errors gracefully
  }
}

export function loadParticipantFromSession(
  roomId: string
): ParticipantIdentity | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(getStorageKey(roomId));
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ParticipantIdentity>;
    if (
      typeof parsed.id === "string" &&
      typeof parsed.name === "string" &&
      (parsed.role === "teacher" || parsed.role === "student")
    ) {
      return {
        id: parsed.id,
        name: parsed.name,
        role: parsed.role,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearParticipantFromSession(roomId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(getStorageKey(roomId));
  } catch {
    // Ignore storage errors
  }
}

export function buildRoomHref(
  roomId: string,
  options?: { name?: string; role?: UserRole }
): string {
  const safeId = encodeURIComponent(roomId);
  const search = new URLSearchParams();
  if (options?.name?.trim()) {
    search.set("name", options.name.trim());
  }
  if (options?.role) {
    search.set("role", options.role);
  }
  const qs = search.toString();
  return qs ? `/room/${safeId}?${qs}` : `/room/${safeId}`;
}
