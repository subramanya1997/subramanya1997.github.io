// This deferred script runs after the article is parsed. Leave the source
// readable if the external renderer is unavailable.
const diagrams = document.querySelectorAll('.language-mermaid');
if (diagrams.length) {
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    const script = document.createElement('script');
    script.src = 'https://unpkg.com/mermaid@10.9.0/dist/mermaid.min.js';
    script.onload = init;
    document.head.appendChild(script);
  }, { rootMargin: '1200px' });
  diagrams.forEach(diagram => observer.observe(diagram));
}

function init() {
  var sources = new WeakMap();

  function activeScheme() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light') return attr;
    return 'light';
  }

  function renderDiagrams() {
    var nodes = document.querySelectorAll('.language-mermaid');
    nodes.forEach(function (node) {
      if (!sources.has(node)) sources.set(node, node.textContent);
      node.textContent = sources.get(node);
      node.removeAttribute('data-processed');
    });

    window.mermaid.initialize({
      startOnLoad: false,
      theme: activeScheme() === 'dark' ? 'dark' : 'default'
    });
    window.mermaid.init(undefined, nodes);
  }

  renderDiagrams();

  // Create overlay element (for dim background on zoom)
  const overlay = document.createElement('div');
  overlay.id = 'mermaid-overlay';
  document.body.appendChild(overlay);
  function close() {
    document.querySelector('.mermaid-container.zoomed')?.classList.remove('zoomed');
    overlay.classList.remove('active');
  }
  overlay.addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') close();
  });

  // Markdown emits pre > code.language-mermaid. Use the existing block so
  // the SVG can be replaced on a theme change without losing its controls.
  diagrams.forEach(diagram => {
    const container = diagram.closest('pre');
    if (!container) return;
    container.classList.add('mermaid-container');
    container.tabIndex = 0;
    container.setAttribute('aria-label', 'Toggle diagram zoom');
    function zoom() {
      const zoomed = container.classList.toggle('zoomed');
      overlay.classList.toggle('active', zoomed);
    }
    container.addEventListener('click', zoom);
    container.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      zoom();
    });
  });

  new MutationObserver(renderDiagrams).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });
}
