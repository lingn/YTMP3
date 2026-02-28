"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { buildConverterUrlWithTemplate, runtimeConfig } from "@/lib/converter";
import { normalizeYouTubeUrl } from "@/lib/youtube";

const SAMPLE_URL = "https://www.youtube.com/watch?v=rz54xF5L1y0";

type Notice = {
  tone: "neutral" | "success" | "error";
  text: string;
};

type FrameStatus = "idle" | "loading" | "ready" | "blocked";

const NOTICE_STYLE: Record<Notice["tone"], string> = {
  neutral: "bg-slate-800/60 text-slate-200",
  success: "bg-emerald-500/15 text-emerald-200",
  error: "bg-rose-500/15 text-rose-200",
};

const HIGHLIGHTS = [
  "ytmp3 song convert",
  "YouTube to MP3",
  "Fast MP4 options",
  "No app required",
];

const HOW_TO_STEPS = [
  "Copy the YouTube video URL you want to convert.",
  "Paste it into the input field on this page.",
  "Click Convert to load the conversion panel.",
  "Choose MP3 or MP4 output and quality options.",
  "Complete conversion and download your file.",
];

const FAQ_ITEMS = [
  {
    q: "What links are supported?",
    a: "This page supports youtube.com, youtu.be, shorts, embed, and live URL formats.",
  },
  {
    q: "Why did the panel not load?",
    a: "Some providers block iframe embedding for specific requests. The page then switches to backup converter servers automatically.",
  },
  {
    q: "What if conversion fails?",
    a: "Check the URL format first, then retry. Some videos may be restricted by the third-party converter policy.",
  },
  {
    q: "Can I use ytmp3 song convert on mobile?",
    a: "Yes. The page is optimized for mobile and desktop browsers, so the flow is the same on phone, tablet, and laptop.",
  },
  {
    q: "Do I need to install software?",
    a: "No. This is a web-based tool, so you can convert directly in your browser without installing a desktop app.",
  },
  {
    q: "Is there a format choice?",
    a: "The conversion panel usually provides MP3 and MP4 options, plus available quality presets from the provider.",
  },
  {
    q: "Why is download speed different for each video?",
    a: "Speed depends on source availability, video duration, provider load, and your current network quality.",
  },
  {
    q: "Does this page host video files?",
    a: "No. This page is a conversion entry and workflow interface. Conversion and file delivery are handled by the provider.",
  },
];

export default function Home() {
  const [inputUrl, setInputUrl] = useState(SAMPLE_URL);
  const [convertedUrl, setConvertedUrl] = useState<string>("");
  const [providerIndex, setProviderIndex] = useState(0);
  const [frameStatus, setFrameStatus] = useState<FrameStatus>("idle");
  const [notice, setNotice] = useState<Notice>({
    tone: "neutral",
    text: "Paste a YouTube URL and click Convert.",
  });

  const panelRef = useRef<HTMLElement | null>(null);
  const loadedRef = useRef(false);

  const providerTemplates = useMemo(() => {
    if (runtimeConfig.converterUrlTemplates.length > 0) {
      return runtimeConfig.converterUrlTemplates;
    }

    return [runtimeConfig.converterUrlTemplate];
  }, []);

  const activeTemplate = providerTemplates[Math.min(providerIndex, providerTemplates.length - 1)] ?? "";

  const iframeSrc = useMemo(() => {
    if (!convertedUrl || !activeTemplate) {
      return "";
    }

    return buildConverterUrlWithTemplate(convertedUrl, activeTemplate);
  }, [activeTemplate, convertedUrl]);

  useEffect(() => {
    if (iframeSrc) {
      panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [iframeSrc]);

  useEffect(() => {
    if (frameStatus !== "loading") {
      return;
    }

    const timer = window.setTimeout(() => {
      if (loadedRef.current) {
        return;
      }

      if (providerIndex < providerTemplates.length - 1) {
        setProviderIndex((current) => current + 1);
        setNotice({
          tone: "neutral",
          text: `Current server is slow or unavailable. Switching to backup ${providerIndex + 2}/${providerTemplates.length}...`,
        });
        return;
      }

      setFrameStatus("blocked");
      setNotice({
        tone: "error",
        text: "Unable to connect to converter server right now. Please retry in a moment.",
      });
    }, 9000);

    return () => window.clearTimeout(timer);
  }, [frameStatus, providerIndex, providerTemplates.length]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalized = normalizeYouTubeUrl(inputUrl);
    if (!normalized) {
      setNotice({
        tone: "error",
        text: "Please enter a valid YouTube URL (youtube.com or youtu.be).",
      });
      return;
    }

    loadedRef.current = false;
    setProviderIndex(0);
    setConvertedUrl(normalized);
    setFrameStatus("loading");
    setNotice({
      tone: "neutral",
      text: "Loading conversion panel...",
    });
  };

  const switchProvider = () => {
    if (!convertedUrl || providerTemplates.length <= 1) {
      return;
    }

    loadedRef.current = false;
    setFrameStatus("loading");
    setProviderIndex((current) => (current + 1) % providerTemplates.length);
    setNotice({
      tone: "neutral",
      text: "Switching converter server...",
    });
  };

  return (
    <div className="relative min-h-screen overflow-hidden text-slate-100">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(900px_500px_at_10%_-10%,rgba(99,102,241,0.24),transparent),radial-gradient(900px_500px_at_90%_0%,rgba(16,185,129,0.16),transparent),linear-gradient(180deg,#020617,#020617)]" />

      <main className="mx-auto w-full max-w-5xl px-4 pb-14 pt-8 sm:px-6 lg:pt-12">
        <header className="mb-8 flex items-center justify-between">
          <div className="text-sm font-semibold tracking-[0.18em] text-slate-200">YTMP3 SONG CONVERT</div>
          <div className="text-xs text-slate-400">Global Fast Converter</div>
        </header>

        <section className="rounded-[30px] bg-slate-900/55 p-6 shadow-2xl shadow-black/30 ring-1 ring-white/10 backdrop-blur-xl sm:p-8">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">ytmp3 song convert</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
            Convert YouTube links to MP3 or MP4 with a clean, fast flow designed for international users.
          </p>

          <form className="mt-7 space-y-4" onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-slate-200" htmlFor="youtube-url">
              YouTube URL
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="youtube-url"
                type="text"
                value={inputUrl}
                onChange={(event) => setInputUrl(event.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-12 flex-1 rounded-xl border border-white/10 bg-slate-950/80 px-4 text-sm text-white outline-none ring-0 transition focus:border-indigo-400"
              />
              <button
                type="submit"
                className="h-12 rounded-xl bg-indigo-500 px-7 text-sm font-medium text-white transition hover:bg-indigo-400"
              >
                Convert
              </button>
              <button
                type="button"
                onClick={() => setInputUrl(SAMPLE_URL)}
                className="h-12 rounded-xl bg-white/5 px-5 text-sm font-medium text-slate-300 transition hover:bg-white/10"
              >
                Sample
              </button>
            </div>

            <p className={`rounded-xl px-4 py-3 text-sm ${NOTICE_STYLE[notice.tone]}`}>{notice.text}</p>
          </form>

          <div className="mt-6 flex flex-wrap gap-2">
            {HIGHLIGHTS.map((item) => (
              <span key={item} className="rounded-full bg-white/5 px-3 py-1 text-xs text-slate-300 ring-1 ring-white/10">
                {item}
              </span>
            ))}
          </div>
        </section>

        {iframeSrc ? (
          <section ref={panelRef} className="mt-8 rounded-3xl bg-slate-900/50 p-4 ring-1 ring-white/10 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-medium text-slate-100">Conversion Panel</h2>
              {providerTemplates.length > 1 ? (
                <button
                  type="button"
                  onClick={switchProvider}
                  className="text-sm text-indigo-300 transition hover:text-indigo-200"
                >
                  Try another server
                </button>
              ) : null}
            </div>

            {frameStatus === "blocked" ? (
              <p className="mb-4 rounded-lg bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
                Unable to connect to converter server. Please retry. If available, use another converter server.
              </p>
            ) : null}

            <iframe
              title="YouTube converter"
              src={iframeSrc}
              {...(runtimeConfig.iframeSandbox ? { sandbox: runtimeConfig.iframeSandbox } : {})}
              {...(runtimeConfig.iframeReferrerPolicy
                ? { referrerPolicy: runtimeConfig.iframeReferrerPolicy }
                : {})}
              loading="lazy"
              onLoad={() => {
                loadedRef.current = true;
                setFrameStatus("ready");
                setNotice({
                  tone: "success",
                  text: "Panel ready. Continue your download below.",
                });
              }}
              className="h-[900px] w-full rounded-2xl border border-white/10 bg-slate-950"
              scrolling="no"
            />
          </section>
        ) : null}

        <section className="mt-14 rounded-[28px] bg-slate-900/40 p-6 ring-1 ring-white/10 sm:p-8">
          <article className="space-y-8 text-sm leading-7 text-slate-300">
            <div>
              <h2 className="text-2xl font-semibold text-slate-100">YTMP3 - The best YouTube to MP3 Converter</h2>
              <p className="mt-3">
                If you search for <strong>ytmp3 song convert</strong>, you usually want one thing: a fast way to
                transform a YouTube URL into downloadable audio or video. This page is built for that exact intent.
                We keep the workflow straightforward, reduce visual noise, and let users move from URL input to
                conversion options in one clear flow.
              </p>
              <p className="mt-3">
                Many users compare multiple ytmp3 song convert sites and notice huge differences in usability. Some
                are overloaded with popups, dense blocks, and confusing CTA stacks. Our approach is conversion-first:
                keep the interface lightweight on top, and keep long-form guidance below for users and search engines.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-100">How to use ytmp3 song convert</h3>
              <ol className="mt-3 list-decimal space-y-1 pl-5">
                {HOW_TO_STEPS.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
              <p className="mt-3">
                This process works for common YouTube links and is optimized for quick completion. If one server fails
                to load, this page can switch to backup providers while keeping users on the same URL.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-100">Why users choose this workflow</h3>
              <p className="mt-3">
                A high-performing ytmp3 song convert page should balance speed, clarity, and reliability. We focus on
                short interaction distance: one input, one primary action, then direct access to conversion options.
                This structure supports both first-time visitors and repeat users who want a fast routine.
              </p>
              <p className="mt-3">
                The layout is mobile-friendly by default. On smaller screens, users still get the same sequence: paste
                URL, convert, pick format, and download. There is no hidden setup, account flow, or app requirement
                before conversion starts.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-100">Supported formats and quality</h3>
              <p className="mt-3">
                The conversion panel typically offers MP3 and MP4 choices, with bitrate or resolution options depending
                on source availability. Exact options can vary by video and provider response, but the page is designed
                to expose available choices quickly without requiring extra navigation.
              </p>
              <p className="mt-3">
                For users searching keywords like ytmp3 song convert 320kbps, the practical result depends on what the
                provider returns for each specific video. Our role is to provide a stable, readable, and fast interface
                to reach those options efficiently.
              </p>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-slate-100">FAQ</h3>
              <div className="mt-3 space-y-3">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="border-b border-white/10 pb-3">
                    <h4 className="font-medium text-slate-100">{item.q}</h4>
                    <p className="mt-1 text-slate-300">{item.a}</p>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>

        <footer className="mt-12 text-center text-xs text-slate-500">
          Use only content you have rights to process. Respect copyright and platform terms.
        </footer>
      </main>
    </div>
  );
}
