// Port of search.md (layout: page, custom_layout: true). The behavior lives in
// search.client.js, loaded after the document has been parsed.
import "@/app/search/page.css";
import bundles from "@/lib/generated/bundles.json";
import { buildSearchItems } from "@/lib/nonhtml";
import { pageMeta } from "@/lib/page-meta";
import PageLayout from "@/components/site/PageLayout";

const meta = pageMeta({
  title: "Search",
  url: "/search/",
  description: "Search posts and books across the archive.",
  robots: "noindex, follow",
  customLayout: true,
  scripts: [bundles.search],
});

export default async function Search() {
  // The initial eight cards only need their metadata. Keep the full-text
  // index off the critical path until a reader searches or filters.
  const recent = (await buildSearchItems())
    .sort((a, b) => (b.date_iso ?? "").localeCompare(a.date_iso ?? ""))
    .slice(0, 8)
    .map(({ content: _content, ...item }) => item);

  return (
    <PageLayout meta={meta}>
      <div className="search-page" data-search-page="">
        <div className="search-shell">
          <header className="search-hero">
            <p className="search-overline">Archive search</p>
            <h1>Search posts and books</h1>
            <p className="search-intro">
              Search across essays, notes, and book writeups by title, excerpt, tag, or full text.
            </p>
          </header>

          <form
            id="search-page-form"
            className="search-form"
            action="/search/"
            method="get"
            role="search"
            data-preserve-lang=""
          >
            <div className="search-input-row">
              <label className="sr-only" htmlFor="search-page-input">
                Search query
              </label>
              <input
                id="search-page-input"
                className="search-input"
                type="search"
                name="q"
                placeholder="Try: AI agents, OIDC, auth, or a tag name"
              />
              <input id="search-kind-input" type="hidden" name="kind" defaultValue="" />
              <button className="search-submit" type="submit">
                Search
              </button>
            </div>

            <div className="search-filters" role="group" aria-label="Filter results by type">
              <button className="search-filter" type="button" data-search-kind="" aria-pressed="true">
                All
              </button>
              <button
                className="search-filter"
                type="button"
                data-search-kind="post"
                aria-pressed="false"
              >
                Posts
              </button>
              <button
                className="search-filter"
                type="button"
                data-search-kind="book"
                aria-pressed="false"
              >
                Books
              </button>
            </div>
          </form>

          <div className="search-meta">
            <p id="search-status" className="search-status" suppressHydrationWarning>
              Loading search index…
            </p>
            <a className="search-meta-link" href="/tags/" data-preserve-lang="" title="Browse tags">
              Browse tags
            </a>
          </div>

          <script
            type="application/json"
            id="recent-results"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(recent).replaceAll("<", "\\u003c") }}
          />
          {/* search.client.js may fill the results before React hydrates. */}
          <div
            id="search-results"
            className="search-results"
            aria-live="polite"
            suppressHydrationWarning
            dangerouslySetInnerHTML={{ __html: "" }}
          />
        </div>
      </div>
    </PageLayout>
  );
}
