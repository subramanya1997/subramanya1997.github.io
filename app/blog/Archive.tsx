"use client";

import { useSyncExternalStore } from "react";

interface Entry {
  url: string;
  year: string;
  tags: string[];
  title: string;
  excerpt?: string;
  date: string;
  dateLabel: string;
  time: string;
  views?: string;
  tagSlugs: string[];
}

// Keep the complete list in the static HTML. The URL restores filters after
// hydration and when readers return to the archive from a post.
function subscribe(refresh: () => void) {
  window.addEventListener("popstate", refresh);
  window.addEventListener("archivechange", refresh);
  return () => {
    window.removeEventListener("popstate", refresh);
    window.removeEventListener("archivechange", refresh);
  };
}

export default function Archive({ entries }: { entries: Entry[] }) {
  const search = useSyncExternalStore(
    subscribe,
    () => location.search,
    () => "",
  );
  const params = new URLSearchParams(search);
  const topics = [...new Set(entries.flatMap((entry) => entry.tags))].sort();
  const years = [...new Set(entries.map((entry) => entry.year))];
  const topic = topics.find((tag) => tag === params.get("topic")) ?? "";
  const year = years.find((date) => date === params.get("year")) ?? "";
  const compact = params.get("view") === "compact";

  function update(nextTopic: string, nextYear: string, nextCompact: boolean) {
    const url = new URL(location.href);
    const filters = { topic: nextTopic, year: nextYear, view: nextCompact ? "compact" : "" };
    for (const [key, value] of Object.entries(filters)) {
      if (value) url.searchParams.set(key, value);
      else url.searchParams.delete(key);
    }
    history.replaceState(null, "", url);
    window.dispatchEvent(new Event("archivechange"));
  }

  const results = entries.filter(
    (entry) => (!topic || entry.tags.includes(topic)) && (!year || entry.year === year),
  );

  return (
    <section className="archive" aria-label="Blog posts">
      <div className="archive-tools">
        <span className="archive-count" aria-live="polite">
          <span key={results.length}>
            {results.length} {results.length === 1 ? "post" : "posts"}
          </span>
        </span>
        <select
          aria-label="Filter by topic"
          value={topic}
          onChange={(event) => update(event.target.value, year, compact)}
        >
          <option value="">All topics</option>
          {topics.map((tag) => (
            <option key={tag}>{tag}</option>
          ))}
        </select>
        <select
          aria-label="Filter by year"
          value={year}
          onChange={(event) => update(topic, event.target.value, compact)}
        >
          <option value="">All years</option>
          {years.map((date) => (
            <option key={date}>{date}</option>
          ))}
        </select>
        {(year || topic) && (
          <button type="button" onClick={() => update("", "", compact)}>
            Clear
          </button>
        )}
        <div role="group" aria-label="Post layout">
          <button
            type="button"
            aria-label="Show excerpts"
            title="Show excerpts"
            aria-pressed={!compact}
            onClick={() => update(topic, year, false)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 3h16M2 7h10M2 13h16M2 17h10" />
            </svg>
          </button>
          <button
            type="button"
            aria-label="Compact list"
            title="Compact list"
            aria-pressed={compact}
            onClick={() => update(topic, year, true)}
          >
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2 4h1m4 0h11M2 10h1m4 0h11M2 16h1m4 0h11" />
            </svg>
          </button>
        </div>
      </div>
      {!results.length && (
        <p className="archive-empty">
          No posts about {topic} in {year}. Try another year or clear the filters.
        </p>
      )}
      <ul className={compact ? "compact" : undefined}>
        {results.map((entry) => (
          <li key={entry.url}>
            <div className="archive-date">
              <time dateTime={entry.date}>{entry.dateLabel}</time>
              <span>{entry.time} read</span>
              {entry.views && <span>{entry.views} views</span>}
            </div>
            <div className="archive-copy">
              <h2>
                <a href={entry.url} data-preserve-lang="">
                  {entry.title}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    width="21"
                    height="21"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 16 16 4M5 4h11v11" />
                  </svg>
                </a>
              </h2>
              <p>{entry.excerpt}</p>
              <div className="archive-tags">
                {entry.tags.map((tag, i) => (
                  <a key={tag} href={`/tags/${entry.tagSlugs[i]}/#posts`} data-preserve-lang="">
                    {tag}
                  </a>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
