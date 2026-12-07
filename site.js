/* =================================
   SITE TOOLS (used on every page)
   1. Text size buttons (accessibility)
   2. Site search
   3. Footer: author credentials + created / updated dates
   4. Notifications (welcome + contact form)
   5. Responsive image map
================================= */

(function () {

    const PAGES = [
        { url: "index.html",      name: "Home" },
        { url: "biodata.html",    name: "Biodata" },
        { url: "experience.html", name: "Experience" },
        { url: "education.html",  name: "Education" },
        { url: "family.html",     name: "Family" },
        { url: "gallery.html",    name: "Gallery" },
        { url: "contact.html",    name: "Contact" },
        { url: "sitemap.html",    name: "Site Map" }
    ];

    const CREATED = "5 December 2026";

    function save(key, value) {
        try { localStorage.setItem(key, value); } catch (e) {}
    }

    function load(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }


    /* title font (Playfair Display) */
    if (!document.querySelector('link[href*="Playfair+Display"]')) {
        const font = document.createElement("link");
        font.rel = "stylesheet";
        font.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap";
        document.head.appendChild(font);
    }

    /* site map styles (for the SITE MAP button) */
    if (!document.querySelector('link[href="sitemap.css"]')) {
        const css = document.createElement("link");
        css.rel = "stylesheet";
        css.href = "sitemap.css";
        document.head.appendChild(css);
    }


    /* ---------- 1 + 2. TOOLBAR UNDER THE HEADER ---------- */

    const bar = document.createElement("div");
    bar.className = "site-tools";
    bar.innerHTML =
        '<div class="text-size" role="group" aria-label="Text size">' +
            '<span>TEXT SIZE</span>' +
            '<button type="button" data-size="down" aria-label="Make text smaller">A&minus;</button>' +
            '<button type="button" data-size="reset" aria-label="Normal text size">A</button>' +
            '<button type="button" data-size="up" aria-label="Make text bigger">A+</button>' +
        '</div>' +
        '<a href="sitemap.html" class="sitemap-link">&#9783; SITE MAP</a>' +
        '<form class="site-search" role="search">' +
            '<label for="site-search-input" class="visually-hidden">Search this website</label>' +
            '<input id="site-search-input" type="search" placeholder="Search this website..." autocomplete="off">' +
            '<button type="submit" aria-label="Search">&#128269;</button>' +
            '<div class="search-results" hidden></div>' +
        '</form>';

    const header = document.querySelector("header");
    if (header) {
        header.insertAdjacentElement("afterend", bar);
    } else {
        document.body.prepend(bar);
    }


    /* ---------- 1. TEXT SIZE ---------- */

    const SIZES = [0.9, 1, 1.1, 1.2, 1.3];
    let level = parseInt(load("iqi-text-size") || "1", 10);
    if (isNaN(level) || level < 0 || level >= SIZES.length) level = 1;

    function applySize() {
        document.querySelectorAll("main, section, footer, .page-content")
            .forEach(function (el) { el.style.zoom = ""; });
        document.body.style.zoom = SIZES[level];
        save("iqi-text-size", String(level));
    }

    bar.querySelectorAll(".text-size button").forEach(function (btn) {
        btn.addEventListener("click", function () {
            const action = btn.getAttribute("data-size");
            if (action === "up" && level < SIZES.length - 1) level++;
            if (action === "down" && level > 0) level--;
            if (action === "reset") level = 1;
            applySize();
        });
    });

    applySize();


    /* ---------- 2. SEARCH ---------- */

    const form = bar.querySelector(".site-search");
    const input = bar.querySelector("#site-search-input");
    const results = bar.querySelector(".search-results");
    let pageTexts = null;

    function loadPages() {
        if (pageTexts) return Promise.resolve(pageTexts);
        return Promise.all(PAGES.map(function (p) {
            return fetch(p.url)
                .then(function (r) { return r.text(); })
                .then(function (html) {
                    const doc = new DOMParser().parseFromString(html, "text/html");
                    doc.querySelectorAll("script, style, header, footer").forEach(function (n) { n.remove(); });
                    const text = (doc.body ? doc.body.textContent : "").replace(/\s+/g, " ").trim();
                    return { url: p.url, name: p.name, text: text };
                })
                .catch(function () {
                    return { url: p.url, name: p.name, text: "" };
                });
        })).then(function (list) {
            pageTexts = list;
            return list;
        });
    }

    function escapeHTML(s) {
        return s.replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function search(query) {
        const q = query.trim().toLowerCase();
        if (!q) {
            results.hidden = true;
            return;
        }
        loadPages().then(function (list) {
            const hits = [];
            list.forEach(function (p) {
                const lower = p.text.toLowerCase();
                const i = lower.indexOf(q);
                if (i !== -1 || p.name.toLowerCase().indexOf(q) !== -1) {
                    const start = Math.max(0, i - 40);
                    const snippet = i === -1 ? p.text.slice(0, 90) : p.text.slice(start, i + q.length + 50);
                    hits.push({ page: p, snippet: snippet });
                }
            });

            if (hits.length === 0) {
                results.innerHTML = '<p class="no-result">No results for "' + escapeHTML(query) + '"</p>';
            } else {
                results.innerHTML = hits.map(function (h) {
                    return '<a href="' + h.page.url + '"><strong>' + h.page.name + '</strong>' +
                           '<span>...' + escapeHTML(h.snippet) + '...</span></a>';
                }).join("");
            }
            results.hidden = false;
        });
    }

    form.addEventListener("submit", function (e) {
        e.preventDefault();
        search(input.value);
    });

    input.addEventListener("input", function () {
        if (input.value.trim().length >= 2) search(input.value);
        else results.hidden = true;
    });

    document.addEventListener("click", function (e) {
        if (!form.contains(e.target)) results.hidden = true;
    });


    /* ---------- 3. FOOTER: CREDENTIALS + DATES ---------- */

    const footer = document.querySelector("footer");
    if (footer) {
        const updated = new Date(document.lastModified);
        const updatedText = isNaN(updated) ? CREATED :
            updated.toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric" });

        const info = document.createElement("div");
        info.className = "footer-info";
        info.innerHTML =
            '<p>Website by <strong>Nurishqi Umaira Mohd Anuar</strong> &middot; ' +
            'Diploma in Information Management, ' +
            '<abbr title="Universiti Teknologi MARA">UiTM</abbr> Segamat &middot; ' +
            '<a href="mailto:nurishqi05@gmail.com">nurishqi05@gmail.com</a></p>' +
            '<p class="footer-dates">Created: ' + CREATED + ' &nbsp;|&nbsp; Last updated: ' + updatedText + '</p>';
        footer.appendChild(info);
    }


    /* ---------- 4. NOTIFICATIONS ---------- */

    function toast(message) {
        const box = document.createElement("div");
        box.className = "site-toast";
        box.setAttribute("role", "status");
        box.textContent = message;
        document.body.appendChild(box);
        setTimeout(function () { box.classList.add("show"); }, 50);
        setTimeout(function () {
            box.classList.remove("show");
            setTimeout(function () { box.remove(); }, 500);
        }, 4000);
    }

    // welcome message, once per visit
    let welcomed = null;
    try { welcomed = sessionStorage.getItem("iqi-welcomed"); } catch (e) {}
    if (!welcomed) {
        const hour = new Date().getHours();
        const greet = hour < 12 ? "Good morning" : hour < 19 ? "Good afternoon" : "Good evening";
        setTimeout(function () {
            toast(greet + "! Welcome to Nurishqi Umaira's portfolio ✨");
        }, 800);
        try { sessionStorage.setItem("iqi-welcomed", "yes"); } catch (e) {}
    }

    // contact form message
    const contactForm = document.querySelector(".contact-form");
    if (contactForm) {
        contactForm.addEventListener("submit", function () {
            toast("Thank you! Your email app will open to send the message.");
        });
    }


    /* ---------- 5. RESPONSIVE IMAGE MAP ---------- */

    const mapImg = document.querySelector("img[usemap]");
    if (mapImg) {
        const map = document.querySelector('map[name="' + mapImg.getAttribute("usemap").slice(1) + '"]');
        const areas = map ? map.querySelectorAll("area") : [];
        areas.forEach(function (a) { a.dataset.coords = a.coords; });

        function resizeMap() {
            if (!mapImg.naturalWidth) return;
            const scale = mapImg.clientWidth / mapImg.naturalWidth;
            areas.forEach(function (a) {
                a.coords = a.dataset.coords.split(",").map(function (n) {
                    return Math.round(parseInt(n, 10) * scale);
                }).join(",");
            });
        }

        if (mapImg.complete) resizeMap();
        mapImg.addEventListener("load", resizeMap);
        window.addEventListener("resize", resizeMap);
    }

})();
