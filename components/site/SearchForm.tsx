// The link opens the search palette with JS and goes to /search/ without it.
function SearchIcon({ size }: { size: number }) {
  return (
    <svg
      className="search-icon"
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="8"></circle>
      <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  );
}

export function SearchToggle() {
  return (
    <a
      className="search-toggle"
      href="/search/"
      aria-label="Search posts and books"
      aria-keyshortcuts="/ Meta+K Control+K"
      data-search-open=""
      data-preserve-lang=""
    >
      <SearchIcon size={19} />
    </a>
  );
}
