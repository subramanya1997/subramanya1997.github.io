import Landscape from "@/components/landscape/Landscape";
import Newsletter from "@/components/site/Newsletter";
import SiteShell from "@/components/site/SiteShell";
import { getAllPosts, slugifyTag } from "@/lib/content";
import { memoizedHtml } from "@/lib/nonhtml";
import { pageMeta } from "@/lib/page-meta";
import { viewsFor } from "@/lib/site-data";
import { isoDate, readingTime } from "@/lib/text";
import Archive from "./Archive";

const meta = pageMeta({
  title: "Blog",
  url: "/blog/",
  description: "Essays by Subramanya N on AI agent identity, security, and infrastructure.",
  customLayout: true,
});

const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export default async function BlogIndex() {
  const posts = getAllPosts();
  const entries = await Promise.all(
    posts.map(async (post) => {
      const { title, excerpt, tags = [] } = post.frontmatter;
      const time = readingTime(await memoizedHtml(post.url, post.content)).replace("mins", "min");
      const views = viewsFor(post.url);
      return {
        year: post.year,
        tags,
        content: (
          <>
            <div className="archive-date">
              <time dateTime={isoDate(post.date)}>{dateFormat.format(post.date)}</time>
              <span>{time} read</span>
              {views !== undefined && <span>{views.toLocaleString("en-US")} views</span>}
            </div>
            <div className="archive-copy">
              <h2>
                <a href={post.url} data-preserve-lang="">
                  {title}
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
              <p>{excerpt}</p>
              <div className="archive-tags">
                {tags.map((tag) => (
                  <a key={tag} href={`/tags/${slugifyTag(tag)}/#posts`} data-preserve-lang="">
                    {tag}
                  </a>
                ))}
              </div>
            </div>
          </>
        ),
        url: post.url,
      };
    }),
  );

  return (
    <SiteShell meta={meta} newsletterRail={false} wrapClassName="journal">
      <div className="journal-intro">
        <header>
          <h1>
            Blog<span aria-hidden="true">.</span>
          </h1>
          <p>Essays on AI agents, identity, security, and the infrastructure behind them.</p>
          <nav aria-label="Follow the blog">
            <a href="#subscribe">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <rect x="2" y="4" width="16" height="12" rx="2" />
                <path d="m3 5 7 6 7-6" />
              </svg>
              Subscribe
            </a>
            <a href="/feed.xml">
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M3 3a14 14 0 0 1 14 14M3 9a8 8 0 0 1 8 8" />
                <circle cx="4" cy="16" r="1" />
              </svg>
              RSS feed
            </a>
          </nav>
        </header>
        <Landscape skyline="sf" />
      </div>
      <Archive entries={entries} />
      <section id="subscribe" aria-label="Subscribe to the newsletter">
        <Newsletter />
      </section>
    </SiteShell>
  );
}
