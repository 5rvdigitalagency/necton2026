(function () {
  const redirects ={
  "redirects": [
    {
      "source": "/resources/blogs/network-cabling-installation-uk-business-guide",
      "destination": "/resources/blogs/network-cabling-installation",
      "permanent": true
    },
    {
      "source": "/services/network-design",
      "destination": "/resources/blogs/network-design-implementation",
      "permanent": true
    },
     {
      "source": "/contact-form",
      "destination": "/contact",
      "permanent": true
    }
  ]
}

  const currentPath = window.location.pathname.replace(/\/$/, "") || "/";

  if (redirects[currentPath]) {
    window.location.replace(redirects[currentPath]);
  }
})();