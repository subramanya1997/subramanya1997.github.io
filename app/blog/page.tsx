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
  image: "/assets/images/og/blog.png",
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
        title,
        excerpt,
        date: isoDate(post.date),
        dateLabel: dateFormat.format(post.date),
        time,
        views: views?.toLocaleString("en-US"),
        tagSlugs: tags.map(slugifyTag),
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
