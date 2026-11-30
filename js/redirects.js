(function () {
  const redirects = [
    {
      source: "/resources/blogs/network-cabling-installation-uk-business-guide",
      destination: "/resources/blogs/network-cabling-installation"
    },
    {
      source: "/services/network-design",
      destination: "/resources/blogs/network-design-implementation"
    },
    {
      source: "/contact-form",
      destination: "/contact"
    }
  ];

  // Normalise: strip trailing slash, .html and lowercase
  const currentPath = (window.location.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/").toLowerCase();

  const match = redirects.find((r) => r.source.toLowerCase() === currentPath);

  if (match && match.destination !== currentPath) {
    window.location.replace(match.destination + window.location.search + window.location.hash);
  }
})();