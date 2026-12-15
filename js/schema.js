! function() {
    "use strict";

    function t(t, e) {
        if (!document.getElementById(e)) {
            var n = document.createElement("script");
            n.type = "application/ld+json", n.id = e, n.textContent = JSON.stringify(t), document.head.appendChild(n)
        }
    }

    function e() {
        var e = function() {
            var t = document.getElementById("nd-faq-list");
            if (!t) return null;
            var e = t.querySelectorAll(".nd-faq__item");
            if (!e.length) return null;
            var n = [];
            return e.forEach(function(t) {
                var e = t.querySelector("span"),
                    o = t.nextElementSibling;
                if (e && o && o.classList.contains("nd-faq__panel")) {
                    var c = e.textContent.replace(/\s+/g, " ").trim(),
                        r = o.textContent.replace(/\s+/g, " ").trim();
                    c && r && n.push({
                        "@type": "Question",
                        name: c,
                        acceptedAnswer: {
                            "@type": "Answer",
                            text: r
                        }
                    })
                }
            }), n.length ? {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "@id": window.location.origin + window.location.pathname + "#faq",
                url: window.location.origin + window.location.pathname,
                mainEntity: n
            } : null
        }();
        if (!e) return !1;
        var n = document.getElementById("network-faq-schema");
        return n && n.remove(), t(e, "network-faq-schema"), console.log("FAQ Schema successfully generated:", e), !0
    }

    function n() {
        if (!e()) {
            var t = new MutationObserver(function() {
                e() && t.disconnect()
            });
            t.observe(document.body, {
                childList: !0,
                subtree: !0
            }), setTimeout(function() {
                t.disconnect()
            }, 15e3)
        }
    }
    t({
        "@context": "https://schema.org",
        "@graph": [{
            "@type": "Organization",
            "@id": "https://network-consultancy.com/#organization",
            name: "Network Consultancy",
            url: "https://network-consultancy.com/",
            logo: {
                "@type": "ImageObject",
                url: "https://network-consultancy.com/images/misc/logo.png"
            },
            telephone: "+44 (0) 203 150 1401",
            sameAs: ["https://www.facebook.com/NetConSupport/", "https://www.instagram.com/netcon_1/", "https://www.linkedin.com/company/netconsupport/", "https://x.com/NetConSupport", "https://share.google/BW4eE7n8mMS0hFUdd", "http://ftp.syob.net/company/Network%20Consultancy/42630", "https://brandfetch.com/network-consultancy.com"]
        }, {
            "@type": "LocalBusiness",
            "@id": "https://network-consultancy.com/#localbusiness",
            name: "Network Consultancy",
            url: "https://network-consultancy.com/",
            logo: {
                "@type": "ImageObject",
                url: "https://network-consultancy.com/images/misc/logo.png"
            },
            description: "Network Consultancy provides network consultancy, network design, network support, cybersecurity and IT infrastructure solutions for businesses across the UK.",
            telephone: "+44 (0) 203 150 1401",
            address: {
                "@type": "PostalAddress",
                streetAddress: "Beech House, Greenfield Crescent",
                addressLocality: "Edgbaston",
                addressRegion: "Birmingham",
                postalCode: "B15 3BE",
                addressCountry: "GB"
            },
            areaServed: {
                "@type": "Country",
                name: "United Kingdom"
            }
        }, {
            "@type": "WebSite",
            "@id": "https://network-consultancy.com/#website",
            url: "https://network-consultancy.com/",
            name: "Network Consultancy",
            description: "Network Consultancy provides network consultancy, network design, network support, cybersecurity and IT infrastructure solutions for businesses across the UK.",
            publisher: {
                "@id": "https://network-consultancy.com/#organization"
            },
            inLanguage: "en-GB"
        }]
    }, "network-sitewide-schema"), "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", n) : n()
}(),
function() {
    function t() {
        const t = window.location.origin + window.location.pathname,
            e = document.querySelector("h1"),
            n = e ? e.textContent.trim() : document.title.trim(),
            o = document.querySelector('meta[name="description"]'),
            c = o ? o.getAttribute("content").trim() : "",
            r = document.querySelector('meta[property="og:image"]');
        let s = r ? r.getAttribute("content") : "";
        if (!s) {
            const t = document.querySelector(".blog-main img");
            t && (s = t.src)
        }
        const a = document.querySelector(".blog-main__meta span:first-child");
        let i = "";
        if (a) {
            const t = a.textContent.trim().split("/");
            if (3 === t.length) {
                const e = t[0].padStart(2, "0"),
                    n = t[1].padStart(2, "0");
                i = `${t[2].trim()}-${n}-${e}`
            }
        }
        const l = document.querySelector(".blog-main__meta span:nth-child(2)");
        let u = "";
        if (l) {
            u = l.textContent.trim().replace(/^Category:\s*/i, "").trim()
        }
        console.log("=============================="), console.log("BLOGPOSTING SCHEMA"), console.log("=============================="), console.log("URL:", t), console.log("Headline:", n), console.log("Description:", c), console.log("Image:", s), console.log("Blog Date:", i), console.log("Category:", u);
        const d = {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            mainEntityOfPage: {
                "@type": "WebPage",
                "@id": t
            },
            headline: n,
            description: c,
            image: s,
            author: {
                "@type": "Organization",
                name: "Network Consultancy",
                url: "https://network-consultancy.com/"
            },
            publisher: {
                "@type": "Organization",
                name: "Network Consultancy",
                logo: {
                    "@type": "ImageObject",
                    url: "https://network-consultancy.com/images/misc/logo.png"
                }
            },
            datePublished: i,
            dateModified: i,
            articleSection: u
        };
        document.querySelectorAll('script[data-dynamic-blog-schema="true"]').forEach(function(t) {
            t.remove()
        });
        const m = document.createElement("script");
        m.type = "application/ld+json", m.setAttribute("data-dynamic-blog-schema", "true"), m.textContent = JSON.stringify(d, null, 2), document.head.appendChild(m), console.log("Final BlogPosting JSON-LD:", JSON.stringify(d, null, 2))
    }
    document.addEventListener("DOMContentLoaded", function() {
        const t = document.querySelector(".nd-faq__right");
        if (!t) return;
        const e = t.querySelectorAll(".nd-faq");
        if (!e.length) return;
        const n = {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: []
        };
        if (e.forEach(function(t) {
                const e = t.querySelector(".nd-faq__item span"),
                    o = t.querySelector(".nd-faq__panel");
                if (!e || !o) return;
                const c = e.textContent.trim(),
                    r = o.textContent.trim();
                c && r && n.mainEntity.push({
                    "@type": "Question",
                    name: c,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: r
                    }
                })
            }), n.mainEntity.length) {
            const t = document.createElement("script");
            t.type = "application/ld+json", t.textContent = JSON.stringify(n), document.head.appendChild(t)
        }
    }), "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t) : t()
}(),
function() {
    function t() {
        const t = document.querySelector(".nd-faq__right");
        if (!t) return void console.log("FAQ container not found.");
        const e = t.querySelectorAll(".nd-faq__item"),
            n = [];
        if (e.forEach(function(t) {
                const e = t.querySelector("span");
                if (!e) return;
                const o = e.textContent.replace(/\s+/g, " ").trim(),
                    c = t.nextElementSibling;
                if (!c || !c.classList.contains("nd-faq__panel")) return;
                const r = c.textContent.replace(/\s+/g, " ").trim();
                o && r && n.push({
                    "@type": "Question",
                    name: o,
                    acceptedAnswer: {
                        "@type": "Answer",
                        text: r
                    }
                })
            }), !n.length) return void console.log("No FAQ questions/answers found.");
        const o = {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                mainEntity: n
            },
            c = document.querySelector('script[data-dynamic-faq-schema="true"]');
        c && c.remove();
        const r = document.createElement("script");
        r.type = "application/ld+json", r.setAttribute("data-dynamic-faq-schema", "true"), r.textContent = JSON.stringify(o, null, 2), document.head.appendChild(r), console.log("=============================="), console.log("DYNAMIC FAQ SCHEMA CREATED"), console.log("=============================="), console.log("FAQ count:", n.length), console.log(JSON.stringify(o, null, 2))
    }
    "loading" === document.readyState ? document.addEventListener("DOMContentLoaded", t) : t()
}();