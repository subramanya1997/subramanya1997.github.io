// The page shell: header, main column with the newsletter rail, footer,
// back-to-top and site scripts. Every HTML route renders its body through
// this component, so that order stays identical to the Jekyll output.
import type { ReactNode } from "react";
import type { PageMeta } from "@/lib/page-meta";
import Analytics from "./Analytics";
import Footer from "./Footer";
import Header from "./Header";
import Newsletter from "./Newsletter";
import PageHead from "./PageHead";
import bundles from "@/lib/generated/bundles.json";

export interface SiteShellProps {
  meta: PageMeta;
  /** Which Jekyll layout the page used — drives analytics `content_type`. */
  layout?: "page" | "default" | "post";
  children?: ReactNode;
  /**
   * Verbatim HTML for the `.wrap` container. Used by the 404 page, whose body
   * contains an HTML comment that JSX cannot express.
   */
  rawContent?: string;
  /**
   * Class Jekyll put on <body> (loop pages use "loop-shell"). The App Router
   * has a single root layout, so it is applied with an inline script that runs
   * while the body is still parsing — before any content paints.
   */
  bodyClass?: string;
  /** Extra class on the `.wrap` container (the handbook widens it). */
  wrapClassName?: string;
  /**
   * The site-wide newsletter card in a sticky right column (inline after the
   * content on narrow screens). Off for layouts that place it themselves —
   * the handbook puts it in its own right column under "On this page".
   */
  newsletterRail?: boolean;
}

export default function SiteShell({
  meta,
  layout = "page",
  children,
  rawContent,
  bodyClass,
  wrapClassName,
  newsletterRail = true,
}: SiteShellProps) {
  const wrapClass = [
    "wrap",
    newsletterRail ? "wrap-rail" : null,
    wrapClassName ?? null,
  ]
    .filter(Boolean)
    .join(" ");
  // Page body: verbatim HTML (404) or React children.
  const body =
    rawContent !== undefined ? { dangerouslySetInnerHTML: { __html: rawContent } } : { children };
  return (
    <>
      <PageHead meta={meta} />
      {bodyClass !== undefined && (
        <script
          dangerouslySetInnerHTML={{
            __html: `document.body.classList.add(${JSON.stringify(bodyClass)});`,
          }}
        />
      )}
      <Analytics meta={meta} layout={layout} />

      <Header url={meta.url} />

      <main className="page-content" id="main-content" role="main">
        {!newsletterRail ? (
          <div className={wrapClass} {...body} />
        ) : (
          <div className={wrapClass}>
            <div className="site-rail-layout">
              <div className="site-rail-main" {...body} />
              <aside className="site-rail" aria-label="Newsletter">
                <div className="site-rail-sticky">
                  <Newsletter />
                </div>
              </aside>
            </div>
            {/* Narrow screens: no right column, so the card is a dismissible
                sheet that site.client.js slides up from the bottom. */}
            <aside
              className="nl-sheet"
              id="newsletter-sheet"
              aria-label="Newsletter sign-up"
              inert
              suppressHydrationWarning
            >
              <button
                type="button"
                className="nl-sheet-close"
                data-newsletter-close=""
                aria-label="Close newsletter sign-up"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
              <Newsletter />
            </aside>
          </div>
        )}
      </main>

      <Footer />

      {/* Back to Top Button */}
      <button id="back-to-top" className="back-to-top" aria-label="Back to top">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="12" y1="19" x2="12" y2="5"></line>
          <polyline points="5 12 12 5 19 12"></polyline>
        </svg>
      </button>

      <script src={bundles.site} defer />

      {(meta.scripts ?? []).map((src) => (
        <script key={src} src={src} defer />
      ))}
    </>
  );
}
