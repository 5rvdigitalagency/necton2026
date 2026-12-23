! function() {
    "use strict";
    var e = document.getElementById("site-navbar");
    if (e && !e.getAttribute("data-navbar-ready")) {
        e.setAttribute("data-navbar-ready", "1");
        var t = {
                bulb: k('<path d="M9.5 17.5h5M10.5 20.5h3M12 3a6 6 0 0 0-3.9 10.6c.6.5.9 1.2.9 1.9h6c0-.7.3-1.4.9-1.9A6 6 0 0 0 12 3z"/>'),
                nodes: k('<circle cx="5" cy="6" r="2.2"/><circle cx="19" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.2"/><path d="M6.3 7.8 10.7 16M17.7 7.8 13.3 16M7.2 6h9.6"/>'),
                tool: k('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
                headset: k('<path d="M4.5 13a7.5 7.5 0 0 1 15 0"/><rect x="3" y="13" width="4" height="6" rx="1.6"/><rect x="17" y="13" width="4" height="6" rx="1.6"/><path d="M19.5 19a3 3 0 0 1-3 3H13"/>'),
                gauge: k('<path d="M12 14.5 15.5 11"/><path d="M20.5 15.5a8.5 8.5 0 1 0-17 0"/><path d="M5 19h14"/>'),
                wifi: k('<path d="M2.5 9.5a15 15 0 0 1 19 0M5.5 13a10 10 0 0 1 13 0M8.6 16.4a5.3 5.3 0 0 1 6.8 0"/><circle cx="12" cy="19.5" r="1.2" fill="currentColor" stroke="none"/>'),
                shield: k('<path d="M12 3l7 2.8v5.4c0 4.4-2.9 8.2-7 9.8-4.1-1.6-7-5.4-7-9.8V5.8L12 3z"/>'),
                lock: k('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
                refresh: k('<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>'),
                pulse: k('<path d="M22 12h-4l-3 8-6-16-3 8H2"/>'),
                chip: k('<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9.5 2.5v3M14.5 2.5v3M9.5 18.5v3M14.5 18.5v3M2.5 9.5h3M2.5 14.5h3M18.5 9.5h3M18.5 14.5h3"/>'),
                search: k('<circle cx="11" cy="11" r="7"/><path d="m20.5 20.5-4.3-4.3"/>'),
                grid: k('<rect x="4" y="4" width="7" height="7" rx="1.6"/><rect x="13" y="4" width="7" height="7" rx="1.6"/><rect x="4" y="13" width="7" height="7" rx="1.6"/><rect x="13" y="13" width="7" height="7" rx="1.6"/>'),
                bank: k('<path d="M3 9.5 12 4l9 5.5M5.5 10v7.5M10 10v7.5M14 10v7.5M18.5 10v7.5M3 20.5h18"/>'),
                medical: k('<circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/>'),
                scales: k('<path d="M12 4v15M8.5 20.5h7M5 7h14"/><path d="M6.5 7 4 12.5a2.7 2.7 0 0 0 5 0L6.5 7zM17.5 7 15 12.5a2.7 2.7 0 0 0 5 0L17.5 7z"/>'),
                factory: k('<path d="M3 20.5V9l6 3.6V9l6 3.6V4.5h6v16H3z"/>'),
                buildings: k('<path d="M3 20.5h18M5 20.5v-15h8v15M17 9.5h2.5v11M8 9h2M8 13h2"/>'),
                briefcase: k('<rect x="3" y="7.5" width="18" height="13" rx="2"/><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5M3 12.5h18"/>'),
                users: k('<circle cx="9" cy="8" r="3.4"/><path d="M3.5 20a5.5 5.5 0 0 1 11 0M16.3 5a3.4 3.4 0 0 1 0 6.2M20.5 20a5.5 5.5 0 0 0-3.7-5.2"/>'),
                monitor: k('<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M9 21h6M12 17v4"/>')
            },
            a = '<svg class="nav-arrow" width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            i = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
            s = [{
                href: "/services/network-consultancy",
                icon: "bulb",
                title: "Network Consultancy",
                desc: "Independent advice on network strategy"
            }, {
                href: "/services/network-design-and-deployment",
                icon: "nodes",
                title: "Network Design & Deployment",
                desc: "Plan, design and roll out with confidence"
            }, {
                href: "/services/network-installations",
                icon: "tool",
                title: "Network Installations",
                desc: "Professional on-site installation work"
            }, {
                href: "/services/network-support",
                icon: "headset",
                title: "Network Support",
                desc: "Fast, expert help when issues strike"
            }, {
                href: "/services/managed-network-support",
                icon: "gauge",
                title: "Managed Network Support",
                desc: "Proactive monitoring and management"
            }, {
                href: "/services/managed-wireless-lan",
                icon: "wifi",
                title: "Managed Wireless LAN",
                desc: "Business-grade Wi-Fi, managed for you"
            }, {
                href: "/services/firewall-and-network-security",
                icon: "shield",
                title: "Firewall & Network Security",
                desc: "Protect your perimeter, users and data"
            }, {
                href: "/services/remote-working-solutions",
                icon: "lock",
                title: "Remote Access & VPN",
                desc: "Secure access for remote and hybrid teams"
            }, {
                href: "/services/business-continuity-and-network-resilience",
                icon: "refresh",
                title: "Business Continuity",
                desc: "Resilient networks that keep you running"
            }],
            n = [{
                href: "/solutions/network-health-check",
                icon: "pulse",
                title: "Network Health Check",
                desc: "A comprehensive review of your network to identify weaknesses and opportunities."
            }, {
                href: "/solutions/ai-ready-infrastructure-review",
                icon: "chip",
                title: "AI-Ready Infrastructure",
                desc: "Assess whether your infrastructure can support AI-driven business demands."
            }, {
                href: "/solutions/cyber-security-review",
                icon: "search",
                title: "Cyber Security Review",
                desc: "Identify vulnerabilities and close security gaps with expert analysis."
            }],
            r = [{
                href: "/industries/financial-services",
                icon: "bank",
                title: "Financial Services"
            }, {
                href: "/industries/healthcare-and-clinics",
                icon: "medical",
                title: "Healthcare & Clinics"
            }, {
                href: "/industries/charity",
                icon: "users",
                title: "Charity"
            }, {
                href: "/industries/legal-firms",
                icon: "scales",
                title: "Legal Firms"
            }, {
                href: "/industries/manufacturing",
                icon: "factory",
                title: "Manufacturing"
            }, {
                href: "/industries/multi-site-businesses",
                icon: "buildings",
                title: "Multi-Site Businesses"
            }, {
                href: "/industries/educational-institutes",
                icon: "briefcase",
                title: "Educational Institutes"
            }, {
                href: "/industries/recruitment-agencies",
                icon: "users",
                title: "Recruitment Agencies"
            }, {
                href: "/industries/internal-it-teams",
                icon: "monitor",
                title: "Internal IT Teams"
            }],
            o = '<div class="mega-menu mega-menu--services" id="mega-services" role="region" aria-label="Services menu"><div class="mm-inner"><aside class="mm-promo"><span class="mm-promo__label">Services</span><p class="mm-promo__title">Managed Network Services</p><p class="mm-promo__desc">Expert-led, end-to-end IT network support for growing businesses.</p><a href="/services" class="mm-promo__cta">View All Services ' + i + '</a></aside><div class="mm-grid mm-grid--services">' + s.map(_).join("") + "</div></div>" + M("Not sure where to start?", "/solutions/network-health-check", "Book a Network Health Check") + "</div>",
            l = '<div class="mega-menu mega-menu--solutions" id="mega-solutions" role="region" aria-label="Solutions menu"><div class="mm-inner mm-inner--column"><div class="mm-head"><span class="mm-head__title">IT Networking Solutions</span><a href="/solutions/" class="mm-head__all">View All Solutions ' + i + '</a></div><div class="mm-cards">' + n.map(function(e) {
                return '<a href="' + e.href + '" class="mm-card"><span class="mm-ico">' + t[e.icon] + '</span><span class="mm-card__title">' + e.title + '</span><span class="mm-card__desc">' + e.desc + '</span><span class="mm-card__more">Learn more ' + i + "</span></a>"
            }).join("") + "</div></div>" + M("Not sure what fits?", "/contact", "Talk to us") + "</div>",
            c = '<div class="mega-menu mega-menu--industries" id="mega-industries" role="region" aria-label="Industries menu"><div class="mm-inner"><div class="mm-grid mm-grid--industries">' + r.map(_).join("") + '</div><aside class="mm-promo mm-promo--photo"><picture><img src="/images/pages/industries.jpg" alt="" loading="lazy"></picture><div class="mm-promo__body"><span class="mm-promo__label">Industries We Serve</span><p class="mm-promo__title">Tailored Networks for Every Sector</p><a href="/industries" class="mm-promo__cta">Explore All ' + i + "</a></div></aside></div>" + M("Working in another sector?", "/contact", "We can still help") + "</div>";
        e.outerHTML = '<nav class="navbar navbar--sticky" aria-label="Main navigation"><div class="navbar__box"><a href="/" class="navbar__logo" aria-label="Network Consultancy home"><img src="/images/misc/logo.png" alt="Network Consultancy" width="150" height="44" loading="eager"></a><div class="navbar__right"><div class="navbar__links"><a href="/about" class="nav-link">About</a><div class="has-mega">' + x("Services", "mega-services") + o + '</div><div class="has-mega">' + x("Solutions", "mega-solutions") + l + '</div><div class="has-mega">' + x("Industries", "mega-industries") + c + '</div><a href="/case-studies/" class="nav-link">Case Studies</a><a href="/resources/blogs/" class="nav-link">Blog</a></div><button type="button" class="nav-icon" data-search-trigger aria-label="Open site search"><svg width="24" height="24" viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2"/><path d="m21 21-4.35-4.35" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button><a href="/contact" class="btn-blue">Enquire Here</a></div><button class="nav-hamburger" id="nav-hamburger" aria-label="Open navigation menu" aria-expanded="false"><span></span><span></span><span></span></button></div></nav><div class="nav-mobile" id="nav-mobile" role="dialog" aria-modal="true" aria-label="Navigation"><button class="nav-mobile__close" id="nav-mobile-close" aria-label="Close menu">&times;</button><div class="nav-mobile__brand"><img src="/images/misc/logo.png" alt="Network Consultancy" width="140" height="40" loading="lazy"></div><nav class="nav-mobile__links"><a href="/about" class="nav-mobile__link">About</a>' + L("Services", "/services", s) + L("Solutions", "/solutions", n) + L("Industries", "/industries", r) + '<a href="/case-studies/" class="nav-mobile__link">Case Studies</a><a href="/resources/blogs/" class="nav-mobile__link">Blog</a><a href="/contact" class="nav-mobile__link">Contact</a><a href="tel:+442031501401" class="nav-mobile__link">Call: +44 20 3150 1401</a></nav><a href="/contact" class="btn-blue">Enquire Here</a></div>';
        var d = window.location.pathname.replace(/index\.html$/, "").replace(/\/$/, "") || "/";
        E(".navbar__links .nav-link"), E(".nav-mobile__link");
        var u = d.split("/").filter(Boolean)[0] || "";
        u && Array.prototype.forEach.call(document.querySelectorAll(".navbar__links .nav-trigger, .nav-mobile__link"), function(e) {
            var t = (e.textContent || "").trim().toLowerCase();
            !t || 0 !== t.indexOf(u) && 0 !== u.indexOf(t.split(" ")[0]) || e.classList.add("active")
        });
        var m = document.querySelector(".navbar");
        if (m) {
            var h = document.createElement("div");
            h.setAttribute("aria-hidden", "true"), h.style.cssText = "position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none;", document.body.insertBefore(h, document.body.firstChild), new IntersectionObserver(function(e) {
                m.classList.toggle("is-scrolled", !e[0].isIntersecting)
            }).observe(h)
        }
        if (!window.__ncMegaBound) {
            window.__ncMegaBound = !0;
            var v = document.querySelectorAll(".has-mega"),
                p = function(e, t) {
                    var a = e.querySelector(".nav-trigger");
                    e.classList.toggle("is-open", t), a && a.setAttribute("aria-expanded", t ? "true" : "false")
                },
                g = function(e) {
                    Array.prototype.forEach.call(v, function(t) {
                        e && t === e || p(t, !1)
                    })
                };
            Array.prototype.forEach.call(v, function(e) {
                var t, a = e.querySelector(".nav-trigger");

                function i() {
                    clearTimeout(t), g(e), p(e, !0)
                }
                e.addEventListener("mouseenter", function() {
                    window.matchMedia("(hover: hover)").matches && i()
                }), e.addEventListener("mouseleave", function() {
                    t = setTimeout(function() {
                        p(e, !1)
                    }, 180)
                }), a && (a.addEventListener("click", function() {
                    e.classList.contains("is-open") ? p(e, !1) : i()
                }), a.addEventListener("keydown", function(t) {
                    "Escape" === t.key && (p(e, !1), a.focus())
                })), e.addEventListener("focusout", function() {
                    setTimeout(function() {
                        e.contains(document.activeElement) || p(e, !1)
                    }, 0)
                })
            }), document.addEventListener("click", function(e) {
                e.target.closest(".has-mega") || g()
            }), document.addEventListener("keydown", function(e) {
                "Escape" === e.key && g()
            })
        }
        var f = document.getElementById("nav-hamburger"),
            b = document.getElementById("nav-mobile"),
            y = document.getElementById("nav-mobile-close"),
            w = document.querySelector(".nav-backdrop");
        w || ((w = document.createElement("div")).className = "nav-backdrop", document.body.appendChild(w)), f && f.addEventListener("click", function() {
            var e = window.innerWidth - document.documentElement.clientWidth;
            document.body.style.overflow = "hidden", e > 0 && (document.body.style.paddingRight = e + "px"), b && b.classList.add("is-open"), w.classList.add("is-open"), f && (f.classList.add("open"), f.setAttribute("aria-expanded", "true")), y && y.focus()
        }), y && y.addEventListener("click", A), w.addEventListener("click", A), document.addEventListener("keydown", function(e) {
            "Escape" === e.key && b && b.classList.contains("is-open") && A()
        }), window.addEventListener("resize", function() {
            window.innerWidth > 1024 && b && b.classList.contains("is-open") && A()
        }), Array.prototype.forEach.call(document.querySelectorAll(".nav-mobile__toggle"), function(e) {
            e.addEventListener("click", function() {
                var t = e.closest(".nav-mobile__group"),
                    a = t.classList.contains("is-open");
                Array.prototype.forEach.call(document.querySelectorAll(".nav-mobile__group.is-open"), function(e) {
                    e.classList.remove("is-open");
                    var t = e.querySelector(".nav-mobile__toggle");
                    t && t.setAttribute("aria-expanded", "false")
                }), a || (t.classList.add("is-open"), e.setAttribute("aria-expanded", "true"))
            })
        })
    }

    function k(e) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + e + "</svg>"
    }

    function _(e) {
        return '<a href="' + e.href + '" class="mm-link"><span class="mm-ico">' + t[e.icon] + '</span><span class="mm-txt"><span class="mm-title">' + e.title + "</span>" + (e.desc ? '<span class="mm-desc">' + e.desc + "</span>" : "") + "</span></a>"
    }

    function M(e, t, a) {
        return '<div class="mm-foot"><span class="mm-foot__label">' + e + '</span><a href="' + t + '" class="mm-foot__link">' + a + " " + i + "</a></div>"
    }

    function x(e, t) {
        return '<button type="button" class="nav-link nav-trigger" aria-haspopup="true" aria-expanded="false" aria-controls="' + t + '">' + e + " " + a + "</button>"
    }

    function L(e, t, s) {
        return '<div class="nav-mobile__group"><div class="nav-mobile__row"><a href="' + t + '" class="nav-mobile__link">' + e + '</a><button type="button" class="nav-mobile__toggle" aria-expanded="false" aria-label="Show ' + e + ' pages">' + a + '</button></div><div class="nav-mobile__sub">' + s.map(function(e) {
            return '<a href="' + e.href + '" class="nav-mobile__sublink">' + e.title + "</a>"
        }).join("") + '<a href="' + t + '" class="nav-mobile__sublink nav-mobile__sublink--all">View all ' + i + "</a></div></div>"
    }

    function E(e) {
        var t = document.querySelectorAll(e);
        Array.prototype.forEach.call(t, function(e) {
            var t = (e.getAttribute("href") || "").replace(/index\.html$/, "").replace(/\/$/, "") || "/";
            "/" !== t && (d !== t && 0 !== d.indexOf(t + "/") && 0 !== d.indexOf(t) || (e.classList.add("active"), e.setAttribute("aria-current", "page")))
        })
    }

    function A() {
        b && b.classList.remove("is-open"), w.classList.remove("is-open"), f && (f.classList.remove("open"), f.setAttribute("aria-expanded", "false")), document.body.style.overflow = "", document.body.style.paddingRight = ""
    }
}(); // This is just a sample script. Paste your real code (javascript or HTML) here.

if ('this_is' == /an_example/) {
    of_beautifier();
} else {
    var a = b ? (c % d) : e[f];
}