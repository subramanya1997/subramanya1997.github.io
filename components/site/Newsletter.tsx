// Newsletter sign-up card (posts to a Google Form through a hidden iframe).
// SiteShell renders it in the sticky right rail on every page; the handbook
// places it in its own right column.
import { getSiteConfig } from "@/lib/site-data";

interface NewsletterConfig {
  enabled?: boolean;
  google_form_action?: string;
  google_form_entry?: string;
  heading?: string;
  tagline?: string;
  button_text?: string;
  success_message?: string;
}

export default function Newsletter() {
  const newsletter = getSiteConfig().newsletter as NewsletterConfig;
  if (!newsletter.enabled) return null;

  return (
    <>
      <div className="newsletter-card">
        <div className="newsletter-inner">
          <div className="newsletter-text">
            <h3 className="newsletter-heading">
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
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
                <polyline points="22,6 12,13 2,6"></polyline>
              </svg>
              {newsletter.heading}
            </h3>
            <p className="newsletter-tagline">{newsletter.tagline}</p>
          </div>
          <form
            className="js-newsletter-form"
            action={newsletter.google_form_action}
            method="POST"
            target="newsletter-iframe"
          >
            <div className="newsletter-input-group">
              <input
                type="email"
                name={newsletter.google_form_entry}
                placeholder="your@email.com"
                required
                autoComplete="email"
                className="newsletter-email"
                aria-label="Email address"
              />
              <button type="submit" className="newsletter-btn">
                <span className="btn-text">{newsletter.button_text}</span>
                <span className="btn-loading" style={{ display: "none" }}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M12 2v4m0 12v4m-7.07-15.07l2.83 2.83m8.48 8.48l2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48l2.83-2.83" />
                  </svg>
                </span>
              </button>
            </div>
            <p className="newsletter-privacy">No spam. Unsubscribe anytime.</p>
          </form>
          <div className="newsletter-success" style={{ display: "none" }}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
              <polyline points="22 4 12 14.01 9 11.01"></polyline>
            </svg>
            <p>{newsletter.success_message}</p>
          </div>
        </div>
      </div>
      <iframe name="newsletter-iframe" style={{ display: "none" }} aria-hidden="true"></iframe>
    </>
  );
}
