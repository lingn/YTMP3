const YOUTUBE_HOSTS = new Set([
  "youtube.com",
  "m.youtube.com",
  "music.youtube.com",
  "youtube-nocookie.com",
]);

function normalizeInput(input: string): URL | null {
  const raw = input.trim();

  if (!raw) {
    return null;
  }

  try {
    return new URL(raw);
  } catch {
    try {
      return new URL(`https://${raw}`);
    } catch {
      return null;
    }
  }
}

function toCanonicalVideoUrl(videoId: string | null): string | null {
  if (!videoId) {
    return null;
  }

  const trimmed = videoId.trim();

  // Most YouTube video ids are 11 chars; allow a small safe range to stay compatible.
  if (!/^[a-zA-Z0-9_-]{8,15}$/.test(trimmed)) {
    return null;
  }

  return `https://www.youtube.com/watch?v=${trimmed}`;
}

export function normalizeYouTubeUrl(input: string): string | null {
  const parsed = normalizeInput(input);

  if (!parsed) {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be") {
    const videoId = parsed.pathname.split("/").filter(Boolean)[0] ?? null;
    return toCanonicalVideoUrl(videoId);
  }

  if (!YOUTUBE_HOSTS.has(host)) {
    return null;
  }

  if (parsed.pathname === "/watch") {
    return toCanonicalVideoUrl(parsed.searchParams.get("v"));
  }

  if (parsed.pathname.startsWith("/shorts/") || parsed.pathname.startsWith("/embed/") || parsed.pathname.startsWith("/live/")) {
    const videoId = parsed.pathname.split("/")[2] ?? null;
    return toCanonicalVideoUrl(videoId);
  }

  return null;
}
