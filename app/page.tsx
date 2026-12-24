import Landscape from "@/components/landscape/Landscape";
import ProfileLinks from "@/components/home/ProfileLinks";
import Newsletter from "@/components/site/Newsletter";
import SiteShell from "@/components/site/SiteShell";
import { getAllBooks, getAllPosts } from "@/lib/content";
import { memoizedHtml } from "@/lib/nonhtml";
import { pageMeta } from "@/lib/page-meta";
import { getAbout, getSiteConfig } from "@/lib/site-data";
import { applyLinkAttributes, isoDate, readingTime } from "@/lib/text";

const meta = pageMeta({ url: "/" });
const dateFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

function Arrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 10h14m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function Home() {
  const site = getSiteConfig();
  const about = getAbout();
  const [intro, previous] = about.bio.split(/(?<=\.) (?=Previously,)/, 2);
  const posts = getAllPosts().slice(0, 5);
  const readingTimes = await Promise.all(
    posts.map(async (post) => readingTime(await memoizedHtml(post.url, post.content))),
  );

  return (
    <SiteShell meta={meta} layout="default" newsletterRail={false} wrapClassName="home">
      <section className="home-intro" aria-labelledby="home-name">
        <div>
          <h1 id="home-name">
            {site.title}
            <span aria-hidden="true">.</span>
          </h1>
          <p>{intro}</p>
          {previous && <p>{previous}</p>}
          <ProfileLinks />
        </div>
        <Landscape />
      </section>

      <section className="home-writing" aria-labelledby="latest">
        <div className="home-heading">
          <h2 id="latest">Latest writing</h2>
          <a href="/blog/" data-preserve-lang="">
            All posts <Arrow />
          </a>
        </div>
        <ul>
          {posts.map((post, index) => (
            <li key={post.url}>
              <a className="essay" href={post.url} data-preserve-lang="">
                <time dateTime={isoDate(post.date)}>{dateFormat.format(post.date)}</time>
                <span className="essay-title">{post.frontmatter.title}</span>
                <span className="essay-time">
                  {readingTimes[index].replace("mins", "min")} read
                </span>
                <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </section>

      <div className="home-more">
        <section>
          <div className="home-heading">
            <h2>Background</h2>
            <a href="/work/" data-preserve-lang="">
              Work <Arrow />
            </a>
          </div>
          <p dangerouslySetInnerHTML={{ __html: applyLinkAttributes(about.history, site.url) }} />
        </section>
        <section>
          <div className="home-heading">
            <h2>Books</h2>
            <a href="/publications/" data-preserve-lang="">
              Publications <Arrow />
            </a>
          </div>
          {getAllBooks().map(({ slug, url, frontmatter }) => (
            <div key={slug}>
              <h3>
                <a href={String(frontmatter.web_url ?? url)} data-preserve-lang="">
                  {String(frontmatter.title)}
                </a>
              </h3>
              <p
                dangerouslySetInnerHTML={{
                  __html: applyLinkAttributes(String(frontmatter.excerpt ?? ""), site.url),
                }}
              />
            </div>
          ))}
        </section>
      </div>
      <Newsletter />
    </SiteShell>
  );
}
