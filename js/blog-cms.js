(function () {
  const PER_PAGE = 6;
  const NEW_WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
  const FALLBACK_IMAGE = '/images/pages/network-abstract.jpg';
  const CACHE_KEY = 'netcon-blog-posts';
  const API_URL = '/api/public/blogs';
  const WAIT_MS = 1500;

  // Built-in posts, used if the API is unavailable
  let posts = [
    { slug: 'post-01', urlSlug: 'network-design-implementation', title: 'All You Need to Know About Network Design & Implementation', excerpt: 'A breakdown of the process behind designing and implementing a business network, from consultation and diagramming through to installation and testing.', dateLabel: '17/07/2026', category: 'Infrastructure', image: '/images/pages/unique/Network-Design-Implementation.avif' },
    { slug: 'post-02', urlSlug: 'resilient-network-design', title: 'Key Elements of a Resilient Network', excerpt: 'Build a network that withstands failures. Learn the four key factors every organisation needs to design genuine resilience into their infrastructure.', dateLabel: '15/07/2026', category: 'Services', image: '/images/pages/Key-Elements-Resilient-Network.avif' },
    { slug: 'post-03', urlSlug: 'wireless-vs-wired-networks', title: 'Wireless vs Wired Networks', excerpt: 'Wireless and wired networks each have distinct advantages. Understand the trade-offs to make the right choice for your office environment.', dateLabel: '12/07/2026', category: 'Infrastructure', image: '/images/pages/unique/Wireless-Wired-Networks.avif' },
    { slug: 'post-04', urlSlug: 'wireless-security-solutions', title: 'A Guide to Wireless Security Solutions', excerpt: 'Wireless security is essential for modern businesses. Explore five practical solutions to protect your wireless network from threats.', dateLabel: '10/07/2026', category: 'Security', image: '/images/pages/unique/guide-Wireless-Security-Solutions.avif' },
    { slug: 'post-05', urlSlug: 'cloud-networking-benefits', title: 'Why Your Business Needs Cloud Networking', excerpt: 'Cloud networking is transforming how businesses operate. Discover the key benefits and how to implement it effectively in your organisation.', dateLabel: '07/07/2026', category: 'Cloud', image: '/images/pages/unique/Why-Your-Business-Needs-Cloud-Networking.avif' },
    { slug: 'post-06', urlSlug: 'network-validation', title: 'Network Validation: Everything You Need to Know in 2026', excerpt: 'Ensure your secure wireless network is trustworthy. Learn the key authentication methods and why proactive network validation beats reactive fixes.', dateLabel: '04/07/2026', category: 'Security', image: '/images/pages/unique/Network-Validation-Everything.avif' },
    { slug: 'post-09', urlSlug: 'professional-it-services', title: 'The Value of Professional IT Services', excerpt: 'Professional IT services deliver more than fixes. Understand the full value of working with expert consultants and network specialists.', dateLabel: '28/06/2026', category: 'Managed Services', image: '/images/pages/unique/The-Value-Professional-IT-Services.avif' },
    { slug: 'post-10', urlSlug: 'wlan-guide', title: 'Everything You Need to Know About WLANs', excerpt: 'WLANs are central to modern connectivity. A comprehensive guide to everything you need to know about wireless local area networks.', dateLabel: '25/06/2026', category: 'Infrastructure', image: '/images/pages/unique/Everything-You-Need-About-WLANs.avif' },
    { slug: 'post-11', urlSlug: 'continuous-network-monitoring', title: 'How AI is Reducing Network Downtime and IT Costs', excerpt: 'Artificial intelligence is changing network management by enabling predictive maintenance, anomaly detection, and intelligent resource allocation.', dateLabel: '22/06/2026', category: 'Infrastructure', image: '/images/pages/unique/How-AI-Reducing-Network-Downtime.avif' },
    { slug: 'post-12', urlSlug: 'remote-work-network-security', title: 'Top Network Security Solutions for Remote Working: Expert Tips', excerpt: 'Remote working creates new network security challenges. Discover practical network installation, cloud security, endpoint protection, and IT consulting solutions.', dateLabel: '19/06/2026', category: 'Security', image: '/images/pages/unique/Top-Network-Security-Solutions.avif' },
    { slug: 'post-13', urlSlug: 'secure-hybrid-workspace', title: '3 Steps to Creating a Secure Hybrid Workspace Using Your Network', excerpt: 'Hybrid workplaces depend on secure, reliable networks. Learn how to create a balanced work experience, secure the cloud, and embrace zero trust.', dateLabel: '16/06/2026', category: 'Solutions', image: '/images/pages/technician.jpg' },
    { slug: 'post-14', urlSlug: 'sme-network-consultancy', title: 'Is Your SME Network Holding Your Business Back?', excerpt: 'Is your SME network limiting your growth? Explore the common network challenges facing small businesses and how a consultant can help.', dateLabel: '13/06/2026', category: 'Industries', image: '/images/pages/Is-Your-SME-Network.avif' },
    { slug: 'post-15', urlSlug: 'network-consultancy-services', title: 'Optimising Your Network with Network Consultancy', excerpt: 'A well-designed network is crucial for smooth data flow and robust security. Learn how strategic optimisation and redundancy strengthen infrastructure.', dateLabel: '10/06/2026', category: 'Managed Services', image: '/images/pages/unique/Optimising-Your-Network-Network-Consultancy.avif' },
    { slug: 'post-16', urlSlug: 'network-upgrade-benefits', title: 'Reasons to Upgrade Your Network', excerpt: 'Outdated network infrastructure costs more than you think. Explore the performance, security, and reliability benefits of upgrading your network.', dateLabel: '07/06/2026', category: 'Services', image: '/images/pages/Reasons-Upgrade-Your-Network.avif' },
    { slug: 'post-17', urlSlug: 'cisco-network-convergence-system', title: 'Cisco Network Convergence System', excerpt: 'Cisco Network Convergence System delivers petabit-scale performance for global service providers. Learn about the breakthroughs powering next-generation networks.', dateLabel: '05/06/2026', category: 'Industry News', image: '/images/pages/unique/Cisco-Network-Convergence-System.avif' },
    { slug: 'post-18', urlSlug: 'cisco-security-solutions', title: 'Cisco and VMware Virtualisation Solutions for Modern Business Networks', excerpt: 'Discover how Cisco and VMware virtualisation solutions improve flexibility, resilience, security, and scalability for modern business networks.', dateLabel: '03/06/2026', category: 'Industry News', image: '/images/pages/unique/Virtualised-Networks-Designed-Installed.avif' },
    { slug: 'post-19', urlSlug: 'network-consultant-benefits', title: 'Why Your Business Needs a Network Consultant Partner, Not Just an IT Fixer', excerpt: 'A strategic network consultant partner delivers more than IT fixes. Learn why businesses need expert consultancy to future-proof their infrastructure.', dateLabel: '31/05/2026', category: 'Strategy', image: '/images/pages/unique/Why-Your-Business-Needs-Network.avif' },
    { slug: 'post-20', urlSlug: 'business-network-components', title: '10 Essential Components of a Modern Business Network', excerpt: 'From reliable connectivity and next-generation firewalls to cloud networking and professional design, explore the ten components every modern business network needs.', dateLabel: '21/07/2026', category: 'Infrastructure', image: '/images/pages/unique/Essential-Components-Modern-Business-Network.avif' },
    { slug: 'post-21', urlSlug: 'network-audit-timeline-uk-businesses', title: 'How Long Does a Network Audit Take? A Complete Guide to UK Businesses', excerpt: 'Discover how long a network audit takes for UK businesses, what influences the timeline, what the process involves, and how expert audits improve security and performance.', dateLabel: '27/07/2026', category: 'Infrastructure', image: '/images/pages/unique/Top-Network-Security-Solutions.avif' },
    { slug: 'post-22', urlSlug: 'network-cabling-installation', title: 'Networking Cable Installation: UK Business Guide', excerpt: 'Learn how networking cable installation supports UK businesses with reliable connectivity, secure infrastructure, better performance and future scalability.', dateLabel: '19/08/2026', category: 'Infrastructure', image: '/images/pages/unique/Professional-networking-cable.avif' },
    { slug: 'post-23', urlSlug: 'shadow-ai-cybersecurity-risk-uk-businesses', title: 'Shadow AI Cybersecurity Risk UK Businesses', excerpt: 'Discover how shadow AI can expose business data to security risks and why UK businesses need clear rules for safe AI use', dateLabel: '27/08/2026', category: 'Security', image: '/images/pages/unique/Cybersecurity-Risk-Uk.avif' }
  ];

  // Converts "DD/MM/YYYY" to a timestamp (0 if invalid)
  function parseDate(label) {
    const parts = (label || '').split('/');
    if (parts.length !== 3) return 0;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const year = parseInt(parts[2], 10);
    const t = new Date(year, month, day).getTime();
    return Number.isFinite(t) ? t : 0;
  }

  function sortPosts(list) {
    list.sort((a, b) => parseDate(b.dateLabel) - parseDate(a.dateLabel));
  }

  function escapeHtml(s) {
    return String(s ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function imageType(src) {
    if (/\.avif(?:[?#]|$)/i.test(src)) return 'image/avif';
    if (/\.webp(?:[?#]|$)/i.test(src)) return 'image/webp';
    if (/\.png(?:[?#]|$)/i.test(src)) return 'image/png';
    return 'image/jpeg';
  }

  // If an image fails to load, swap in the fallback once
  function attachFallback(img) {
    if (!img) return;
    img.addEventListener('error', function () {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = 'true';
      img.src = FALLBACK_IMAGE;
      img.removeAttribute('srcset');
    });
  }

  function isNew(post) {
    if (!posts.length) return false;
    const newest = parseDate(posts[0].dateLabel);
    return Math.max(newest, Date.now()) - parseDate(post.dateLabel) <= NEW_WINDOW_MS;
  }

  function renderMain() {
    const list = document.getElementById('blog-list');
    const chipsEl = document.getElementById('blog-filter-chips');
    const resetBtn = document.getElementById('blog-filter-reset');
    const metaEl = document.getElementById('blog-results-meta');
    const pager = document.getElementById('blog-pagination');
    const searchInput = document.getElementById('blog-search-input');
    const sortSelect = document.getElementById('blog-date-sort');

    if (!list || !chipsEl || !metaEl) return;

    // ----- Featured card -----
    const card = document.querySelector('.blog-featured__card');
    const featuredTitle = document.getElementById('featured-article-heading');
    const featuredMeta = document.querySelector('.blog-featured__meta');
    const featuredText = document.querySelector('.blog-featured__text');
    const featuredImg = document.querySelector('.blog-featured__media img');

    // Uses a post marked isFeatured if one exists, otherwise the newest post
    const featured =
      posts
        .filter(p => p.isFeatured)
        .sort((a, b) => (a.featuredRank || 999) - (b.featuredRank || 999))[0] || posts[0];

    if (featured && card && featuredTitle && featuredMeta && featuredText && featuredImg) {
      card.href = '/resources/blogs/' + featured.urlSlug;
      featuredTitle.textContent = featured.title;
      featuredMeta.textContent = featured.dateLabel + ' • ' + featured.category;
      featuredText.textContent = featured.excerpt;
      featuredImg.src = featured.image;
      featuredImg.alt = featured.imageAlt || featured.title;
      attachFallback(featuredImg);
    }

    // ----- State -----
    let activeCategory = 'All';
    let searchTerm = '';
    let currentPage = 1;
    let sortOrder = 'desc';

    // ----- Category chips -----
    const categories = [...new Set(posts.map(p => p.category))].sort();
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'blog-filter__chip';
      btn.setAttribute('data-category', cat);
      btn.textContent = cat;
      chipsEl.appendChild(btn);
    });

    function updateChips() {
      chipsEl.querySelectorAll('.blog-filter__chip').forEach(chip => {
        chip.classList.toggle('is-active', chip.getAttribute('data-category') === activeCategory);
      });
    }

    chipsEl.addEventListener('click', e => {
      const chip = e.target.closest('.blog-filter__chip');
      if (!chip) return;
      activeCategory = chip.getAttribute('data-category') || 'All';
      currentPage = 1;
      updateChips();
      render();
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'All';
        searchTerm = '';
        if (searchInput) searchInput.value = '';
        currentPage = 1;
        updateChips();
        render();
      });
    }

    if (searchInput) {
      let timer = null;
      searchInput.addEventListener('input', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          searchTerm = searchInput.value;
          currentPage = 1;
          render();
        }, 200);
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        sortOrder = sortSelect.value;
        currentPage = 1;
        render();
      });
    }

    // ----- Pagination -----
    function renderPager(totalPages) {
      if (!pager || totalPages <= 1) {
        if (pager) pager.style.display = 'none';
        return;
      }

      pager.style.display = 'flex';
      pager.innerHTML = '';

      const prev = document.createElement('button');
      prev.type = 'button';
      prev.className = 'blog-pagination__btn';
      prev.textContent = '← Previous';
      prev.disabled = currentPage === 1;
      prev.addEventListener('click', () => {
        if (currentPage > 1) { currentPage--; render(); }
      });
      pager.appendChild(prev);

      const numbers = document.createElement('div');
      numbers.className = 'blog-pagination__numbers';
      for (let n = 1; n <= totalPages; n++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'blog-pagination__page';
        btn.textContent = n;
        btn.setAttribute('data-page', n);
        if (n === currentPage) btn.classList.add('is-active');
        btn.addEventListener('click', (page => () => { currentPage = page; render(); })(n));
        numbers.appendChild(btn);
      }
      pager.appendChild(numbers);

      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'blog-pagination__btn';
      next.textContent = 'Next →';
      next.disabled = currentPage === totalPages;
      next.addEventListener('click', () => {
        if (currentPage < totalPages) { currentPage++; render(); }
      });
      pager.appendChild(next);
    }

    // ----- Main render -----
    function render() {
      const term = searchTerm.trim().toLowerCase();

      const filtered = posts.filter(p =>
        (activeCategory === 'All' || p.category === activeCategory) &&
        (!term || (p.title + ' ' + p.excerpt + ' ' + p.category).toLowerCase().includes(term))
      );

      filtered.sort((a, b) =>
        sortOrder === 'asc'
          ? parseDate(a.dateLabel) - parseDate(b.dateLabel)
          : parseDate(b.dateLabel) - parseDate(a.dateLabel)
      );

      const total = filtered.length;
      const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
      if (currentPage > totalPages) currentPage = totalPages;

      const start = PER_PAGE * (currentPage - 1);
      const end = Math.min(start + PER_PAGE, total);
      const pageItems = filtered.slice(start, end);

      list.innerHTML = pageItems.map(p => {
        const type = imageType(p.image);
        const newBadge = isNew(p) ? '<span class="blog-item__new">New</span>' : '';
        return (
          '<article class="blog-item">' +
            '<div class="blog-item__media">' +
              '<picture>' +
                '<source srcset="' + escapeHtml(p.image) + '" type="' + type + '">' +
                '<img src="' + escapeHtml(p.image) + '" alt="' + escapeHtml(p.title) + '" loading="lazy" width="451" height="312">' +
              '</picture>' +
              newBadge +
              '<span class="blog-item__cat">' + escapeHtml(p.category) + '</span>' +
              '<span class="blog-item__date">' + escapeHtml(p.dateLabel) + '</span>' +
            '</div>' +
            '<div class="blog-item__content">' +
              '<h3>' + escapeHtml(p.title) + '</h3>' +
              '<p>' + escapeHtml(p.excerpt) + '</p>' +
              '<a class="blog-item__link" href="/resources/blogs/' + escapeHtml(p.urlSlug) + '">Read More</a>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      // Results message
      const query = searchTerm.trim();
      if (total === 0) {
        metaEl.textContent = query
          ? 'No articles found matching "' + query + '".'
          : 'No articles found for this category.';
      } else {
        metaEl.textContent =
          'Showing ' + (start + 1) + '-' + end + ' of ' + total +
          ' article' + (total === 1 ? '' : 's') +
          (activeCategory !== 'All' ? ' in ' + activeCategory : '') +
          (query ? ' matching "' + query + '"' : '') + '.';
      }

      renderPager(totalPages);

      list.querySelectorAll('img').forEach(attachFallback);

      // Scroll the list into view if it has moved above the screen
      if (list.getBoundingClientRect().top < 0) {
        list.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    updateChips();
    render();
  }

  // ----- "Latest Blog" sidebar -----
  function renderSidebar() {
    let sideCard = null;
    document.querySelectorAll('.blog-side__card').forEach(c => {
      const h3 = c.querySelector('h3');
      if (h3 && h3.textContent.trim() === 'Latest Blog') sideCard = c;
    });

    if (!sideCard) return;
    const existing = sideCard.querySelectorAll('.latest-item');
    if (!existing.length) return;

    // Skip the post the reader is currently on
    const parts = window.location.pathname.split('/').filter(Boolean);
    const currentSlug = parts.length ? parts[parts.length - 1].replace(/\.html$/, '') : null;
    const more = sideCard.querySelector('.blog-side__more');
    const latest = posts.filter(p => p.urlSlug !== currentSlug).slice(0, 3);

    existing.forEach(el => el.remove());

    latest.forEach(p => {
      const a = document.createElement('a');
      a.className = 'latest-item';
      a.href = '/resources/blogs/' + p.urlSlug;
      a.innerHTML =
        '<div class="latest-item__thumb"><img src="' + escapeHtml(p.image) +
        '" alt="" loading="lazy" width="80" height="71"></div>' +
        '<div><p>' + escapeHtml(p.title) + '</p><time>' + escapeHtml(p.dateLabel) + '</time></div>';
      if (more) sideCard.insertBefore(a, more);
      else sideCard.appendChild(a);
      attachFallback(a.querySelector('img'));
    });
  }

  // ----- Startup -----
  window.NETCON_BLOG_POSTS = posts;

  function readCache() {
    try {
      const saved = JSON.parse(localStorage.getItem(CACHE_KEY));
      return Array.isArray(saved) && saved.length ? saved : null;
    } catch (e) {
      return null;
    }
  }

  function writeCache(list) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function fetchPosts() {
    return fetch(API_URL, { headers: { Accept: 'application/json' } })
      .then(res => (res.ok ? res.json() : null))
      .then(data => (data && Array.isArray(data.posts) && data.posts.length ? data.posts : null))
      .catch(() => null);
  }

  // Resolves with the promise's value, or null after ms milliseconds
  function waitFor(promise, ms) {
    return Promise.race([
      promise,
      new Promise(resolve => setTimeout(() => resolve(null), ms))
    ]);
  }

  // Resolves once the image has loaded, or after a short wait
  function preloadImage(src) {
    return waitFor(new Promise(resolve => {
      if (!src) return resolve();
      const img = new Image();
      img.onload = img.onerror = () => resolve();
      img.src = src;
    }), WAIT_MS);
  }

  // Draws the page once, so nothing is redrawn
  function show(list) {
    posts = list;
    sortPosts(posts);
    window.NETCON_BLOG_POSTS = posts;
    renderMain();
    renderSidebar();
  }

  document.addEventListener('DOMContentLoaded', () => {
    const request = fetchPosts();

    // Save the latest posts for the next visit
    request.then(fresh => { if (fresh) writeCache(fresh); });

    const cached = readCache();
    if (cached) {
      // Repeat visit: show the saved posts immediately
      show(cached);
      return;
    }

    // First visit: wait briefly for the API, then draw once
    waitFor(request, WAIT_MS).then(fresh => {
      const list = fresh || posts;
      const newest = [...list]
        .sort((a, b) => parseDate(b.dateLabel) - parseDate(a.dateLabel))[0];

      preloadImage(newest && newest.image).then(() => show(list));
    });
  });
})();