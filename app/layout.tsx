// Root layout: <html>/<body> plus the site-wide <head> tags (favicons, fonts,
// main.css, discovery links). Per-page head tags live in
// components/site/PageHead.tsx.
//
// NOTE: app/globals.css (Tailwind + shadcn) is deliberately NOT imported here.
// The ported pages are styled by the legacy stylesheets in public/css and
// public/assets/css, and Tailwind's preflight would reset them. See
// docs/internal/parity-notes.md.
import type { Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getSiteConfig } from "@/lib/site-data";

// Self-hosted Inter (replaces the fonts.googleapis.com stylesheet): the woff2
// files are served same-origin with a preload, and next/font generates a
// metric-adjusted fallback so the swap doesn't shift layout.
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const display = Newsreader({ subsets: ["latin"], weight: "500", variable: "--font-display" });

// Sets <html lang> from ?lang= before paint.
const LANG_SCRIPT = `
      (function() {
        const lang = new URLSearchParams(window.location.search).get('lang');
        document.documentElement.setAttribute('lang', lang || 'en');
      })();
    `;

// Applies the stored colour-scheme preference before anything paints, so there
// is no flash of the wrong theme. The preference is "light", "dark" or
// "system"; `data-theme-pref` records it (the footer switcher's selected
// segment is styled from it) and `data-theme` carries the resolved scheme that
// css/main.css keys on. With nothing stored neither attribute is set and the
// site renders its light default.
const THEME_SCRIPT = `
      (function() {
        try {
          var stored = localStorage.getItem('theme');
          if (stored !== 'dark' && stored !== 'light' && stored !== 'system') return;
          var root = document.documentElement;
          var resolved = stored;
          if (stored === 'system') {
            resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
          }
          root.setAttribute('data-theme-pref', stored);
          root.setAttribute('data-theme', resolved);
        } catch (e) {}
      })();
    `;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fcfbf7",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const site = getSiteConfig();
  const languages = site.languages.map((language) => language.code).join(",");

  return (
    <html
      lang={site.default_lang}
      data-default-lang={site.default_lang}
      data-supported-languages={languages}
      data-baseurl=""
      className={`${inter.variable} ${display.variable}`}
      // Theme and language are applied before hydration by the scripts below.
      suppressHydrationWarning
    >
      {/* SiteShell's bodyClass script sets a class before hydration. */}
      <body suppressHydrationWarning>
        {/* Colour scheme — must run before any content paints. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />

        {/* Favicons */}
        <link rel="apple-touch-icon" sizes="180x180" href="/assets/favicon/apple-touch-icon.png" />
        <link
          rel="icon"
          type="image/png"
          sizes="512x512"
          href="/assets/favicon/android-chrome-512x512.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="192x192"
          href="/assets/favicon/android-chrome-192x192.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="128x128"
          href="/assets/favicon/favicon-128x128.png"
        />
        <link rel="icon" type="image/png" sizes="64x64" href="/assets/favicon/favicon-64x64.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/assets/favicon/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/assets/favicon/favicon-16x16.png" />
        <link rel="icon" type="image/svg+xml" href="/assets/favicon/favicon.svg" />
        <link rel="shortcut icon" href="/assets/favicon/favicon.ico" />
        <link rel="manifest" href="/assets/favicon/site.webmanifest" />
        <meta name="msapplication-TileColor" content="#555555" />
        <meta name="msapplication-TileImage" content="/assets/favicon/mstile-144x144.png" />

        {/* Custom CSS */}
        <link rel="stylesheet" href="/css/main.css" precedence="site" />

        {/* RSS Feed */}
        <link
          rel="alternate"
          type="application/rss+xml"
          title="RSS Feed"
          href={`${site.url}/feed.xml`}
        />

        {/*
          Agent discovery (RFC 8288 Web Linking + RFC 9727 api-catalog).
          GitHub Pages cannot emit HTTP Link response headers, so we publish the
          equivalent <link> elements here.
        */}
        <link
          rel="api-catalog"
          type="application/linkset+json"
          href={`${site.url}/.well-known/api-catalog`}
          title="Agent resource catalog (RFC 9727)"
        />
        <link
          rel="service-desc"
          type="application/json"
          href={`${site.url}/openapi.json`}
          title="OpenAPI 3.1 specification of the read-only content API"
        />
        <link
          rel="describedby"
          type="text/plain"
          href={`${site.url}/llms.txt`}
          title="Machine-readable site summary (llms.txt)"
        />
        <link
          rel="describedby"
          type="text/plain"
          href={`${site.url}/llms-full.txt`}
          title="Full site content for LLM ingestion (llms-full.txt)"
        />
        <link
          rel="service-doc"
          type="text/html"
          href={`${site.url}/docs/`}
          title="Architecture and developer documentation"
        />
        <link rel="sitemap" type="application/xml" href={`${site.url}/sitemap.xml`} />
        <link rel="search" type="text/html" href={`${site.url}/search/`} title="Site search" />
        <link rel="author" type="text/html" href={`${site.url}/work/`} title={site.title} />

        <script dangerouslySetInnerHTML={{ __html: LANG_SCRIPT }} />

        {children}
        <VercelAnalytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
