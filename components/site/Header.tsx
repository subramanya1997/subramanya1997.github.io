// Site header, plus the skip links that precede it.
// `title` attributes are the ones _plugins/link_attributes.rb adds at build time.
import { getSiteConfig, NAV_LINKS } from "@/lib/site-data";
import { SearchToggle } from "./SearchForm";

export default function Header({ url }: { url: string }) {
  const site = getSiteConfig();
  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <a href="#site-navigation" className="skip-link">
        Skip to navigation
      </a>

      <header className="site-header" role="banner">
        <div className="wrap header-wrap">
          <a
            className="site-title"
            href="/"
            aria-label={`Home - ${site.title}`}
            data-preserve-lang=""
            title={`Home - ${site.title}`}
          >
            <svg aria-hidden="true" width="38" height="32" viewBox="0 0 38 32">
              <path className="brand-sun" d="M20 2h8v2h4v4h2v8h-2v4H18V8h-2V6h2V4h2z" />
              <path
                fill="currentColor"
                stroke="var(--paper)"
                strokeWidth="2"
                d="M0 29v-5h4v-4h4v-4h4v-4h4V8h4v4h4v4h4v4h4v4h4v5z"
              />
              <path fill="var(--paper)" d="M16 14h4v4h4v4h-4v-2h-4v2h-4v-4h4z" />
            </svg>
            {new URL(site.url).hostname}
          </a>

          <nav
            className="site-nav"
            id="site-navigation"
            role="navigation"
            aria-label="Main navigation"
          >
            <div className="trigger" id="nav-menu">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.url}
                  className="page-link animated-link"
                  href={link.url}
                  aria-current={url === link.url ? "page" : undefined}
                  data-preserve-lang=""
                  title={link.title}
                >
                  {link.title}
                </a>
              ))}
            </div>
            <SearchToggle />
            <button
              className="theme-toggle"
              data-theme-toggle=""
              type="button"
              aria-label="Dark mode"
              aria-pressed="false"
              suppressHydrationWarning
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                stroke="currentColor"
                fill="none"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path className="moon" d="M20.8 13A9 9 0 0 1 11 3.2 9 9 0 1 0 20.8 13Z" />
                <g className="sun">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
                </g>
              </svg>
            </button>
            <button
              className="menu-icon"
              aria-label="Toggle navigation menu"
              aria-expanded="false"
              aria-controls="nav-menu"
            >
              <svg viewBox="0 0 18 18" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M1 3h16" />
                <path d="M1 9h16" />
                <path d="M1 15h16" />
              </svg>
              <span className="sr-only">Menu</span>
            </button>
          </nav>
        </div>
      </header>
    </>
  );
}
