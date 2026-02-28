const DEFAULT_CONVERTER_TEMPLATE = "https://clickapi.net/api/widgetplus?url={url}";
const DEFAULT_IFRAME_SANDBOX = "";
const DEFAULT_IFRAME_REFERRER_POLICY = "";

const MONETIZE_LAST_TRIGGER_AT_KEY = "ytc_last_monetize_at";

export type MonetizeResult = {
  triggered: boolean;
  reason: "disabled" | "cooldown" | "blocked" | "opened";
};

export type MonetizeStrategy = "before_conversion" | "after_conversion";
export type IframeFallbackMode = "manual" | "same_tab" | "new_tab";
export type IframeReferrerPolicy =
  | ""
  | "no-referrer"
  | "no-referrer-when-downgrade"
  | "origin"
  | "origin-when-cross-origin"
  | "same-origin"
  | "strict-origin"
  | "strict-origin-when-cross-origin"
  | "unsafe-url";

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }

  return parsed;
}

function parseUrlList(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  return value
    .split(/[,\n]/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function parseTemplateList(value: string | undefined): string[] {
  const templates = parseUrlList(value);
  return templates.length > 0 ? templates : [DEFAULT_CONVERTER_TEMPLATE];
}

function parseMonetizeStrategy(value: string | undefined): MonetizeStrategy {
  if (value === "before_conversion") {
    return "before_conversion";
  }

  return "after_conversion";
}

function parseIframeReferrerPolicy(value: string | undefined): IframeReferrerPolicy {
  if (!value) {
    return "";
  }

  const allowed: IframeReferrerPolicy[] = [
    "",
    "no-referrer",
    "no-referrer-when-downgrade",
    "origin",
    "origin-when-cross-origin",
    "same-origin",
    "strict-origin",
    "strict-origin-when-cross-origin",
    "unsafe-url",
  ];

  return allowed.includes(value as IframeReferrerPolicy)
    ? (value as IframeReferrerPolicy)
    : "";
}

function parseIframeFallbackMode(value: string | undefined): IframeFallbackMode {
  if (value === "manual" || value === "new_tab") {
    return value;
  }

  return "same_tab";
}

export const runtimeConfig = {
  converterUrlTemplate: process.env.NEXT_PUBLIC_CONVERTER_URL_TEMPLATE ?? DEFAULT_CONVERTER_TEMPLATE,
  converterUrlTemplates: parseTemplateList(process.env.NEXT_PUBLIC_CONVERTER_URL_TEMPLATES),
  iframeSandbox: process.env.NEXT_PUBLIC_IFRAME_SANDBOX ?? DEFAULT_IFRAME_SANDBOX,
  iframeReferrerPolicy: parseIframeReferrerPolicy(
    process.env.NEXT_PUBLIC_IFRAME_REFERRER_POLICY ?? DEFAULT_IFRAME_REFERRER_POLICY,
  ),
  iframeFallbackMode: parseIframeFallbackMode(process.env.NEXT_PUBLIC_IFRAME_FALLBACK_MODE),
  monetizeUrls: parseUrlList(process.env.NEXT_PUBLIC_MONETIZE_URLS ?? process.env.NEXT_PUBLIC_MONETIZE_URL),
  monetizeCooldownMs: parsePositiveInt(process.env.NEXT_PUBLIC_MONETIZE_COOLDOWN_MIN, 30) * 60_000,
  monetizeStrategy: parseMonetizeStrategy(process.env.NEXT_PUBLIC_MONETIZE_STRATEGY),
};

export function buildConverterUrlWithTemplate(youtubeUrl: string, template: string): string {
  const encodedUrl = encodeURIComponent(youtubeUrl);

  if (template.includes("{url}")) {
    return template.replace(/\{url\}/g, encodedUrl);
  }

  const queryJoiner = template.includes("?") ? "&" : "?";
  return `${template}${queryJoiner}url=${encodedUrl}`;
}

export function buildConverterUrl(youtubeUrl: string): string {
  return buildConverterUrlWithTemplate(youtubeUrl, runtimeConfig.converterUrlTemplate);
}

function pickMonetizeUrl(urls: string[]): string | null {
  if (urls.length === 0) {
    return null;
  }

  const randomIndex = Math.floor(Math.random() * urls.length);
  return urls[randomIndex] ?? null;
}

export function triggerMonetizeWindow(): MonetizeResult {
  if (typeof window === "undefined") {
    return { triggered: false, reason: "disabled" };
  }

  if (runtimeConfig.monetizeUrls.length === 0) {
    return { triggered: false, reason: "disabled" };
  }

  const now = Date.now();

  try {
    const lastAt = Number.parseInt(localStorage.getItem(MONETIZE_LAST_TRIGGER_AT_KEY) ?? "0", 10);

    if (Number.isFinite(lastAt) && now - lastAt < runtimeConfig.monetizeCooldownMs) {
      return { triggered: false, reason: "cooldown" };
    }
  } catch {
    // ignore storage read failures, still try monetization once in current click.
  }

  const url = pickMonetizeUrl(runtimeConfig.monetizeUrls);

  if (!url) {
    return { triggered: false, reason: "disabled" };
  }

  const popup = window.open(url, "_blank", "noopener,noreferrer");

  if (!popup) {
    return { triggered: false, reason: "blocked" };
  }

  try {
    localStorage.setItem(MONETIZE_LAST_TRIGGER_AT_KEY, String(now));
  } catch {
    // ignore storage write failures.
  }

  return { triggered: true, reason: "opened" };
}
