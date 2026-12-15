/* =========================================================
   THIRUSENTHILKUMAR C — PORTFOLIO INTERACTIVITY & ANIMATIONS
========================================================= */

(() => {
    "use strict";

    const GITHUB_USERNAME = "ThirusenthilkumarC";
    const GITHUB_REPOS_API = `https://api.github.com/users/${GITHUB_USERNAME}/repos?per_page=100&sort=updated`;
    const GITHUB_CACHE_KEY = "thiru_gh_repos_cache_v1";
    const GITHUB_CACHE_TTL_MS = 10 * 60 * 1000;
    const CONTACT_ENDPOINT = "https://formsubmit.co/ajax/kumar3008.2007@gmail.com";
    const CONTACT_EMAIL = "kumar3008.2007@gmail.com";
    const PAGE_SIZE = 6;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Verified repository category tags (used strictly for filter matching alongside live API fields;
    // never used to fabricate descriptions, stars, or URLs).
    const REPO_CATEGORY_MAP = {
        "AeroSync-AI": ["React", "JavaScript", "Full Stack", "Frontend", "Backend"],
        "pixora": ["React", "JavaScript", "Full Stack", "Frontend", "Backend"],
        "Devtrack": ["React", "JavaScript", "Full Stack", "Frontend", "Backend"],
        "hackathon-task-manager-v2": ["React", "JavaScript", "Full Stack", "Frontend", "Backend"],
        "skillora-ai": ["React", "JavaScript", "Full Stack", "Frontend", "Backend"],
        "avenza-web-store": ["React", "Full Stack", "Frontend"],
        "Food-Area": ["React", "Frontend"],
        "Landing-page": ["React", "Frontend"],
        "Ai-Assistant-": ["React", "Frontend"],
        "Ecommerce-": ["JavaScript", "Full Stack", "Frontend", "Backend"],
        "Nexus-Store.": ["Full Stack", "Frontend"],
        "Smart-Attendance-System": ["JavaScript", "Full Stack", "Backend"],
        "Racer-46": ["JavaScript", "Frontend"],
        "Car-Race-Game": ["JavaScript", "Frontend"],
        "To-Do-App": ["JavaScript", "Frontend"],
        "HOME-PAGE": ["Frontend"],
        "Login-page": ["Frontend"],
        "_mr._.thiru_x_x-": ["Frontend"],
        "portfolio-website": ["Frontend"],
        "Ecommerce-website": ["Frontend"]
    };

    // State
    let allRepos = [];
    let filteredRepos = [];
    let activeFilter = "All";
    let searchQuery = "";
    let visibleCount = PAGE_SIZE;
    let animationsInitialized = false;
    let scrollSpyLockedUntil = 0;

    // DOM References
    const introEl = document.getElementById("intro");
    const skipIntroBtn = document.getElementById("skip-intro");
    const realSiteEl = document.getElementById("real-site");
    const headerEl = document.getElementById("site-header");
    const navListEl = document.getElementById("nav-list");
    const navIndicatorEl = document.getElementById("nav-indicator");
    const hamburgerBtn = document.getElementById("hamburger-btn");
    const mobileDrawerEl = document.getElementById("mobile-drawer");
    const typedRoleEl = document.getElementById("typed-role");
    const cursorGlowEl = document.getElementById("cursor-glow");

    // Projects DOM
    const projectsGridEl = document.getElementById("projects-grid");
    const projectsStatusEl = document.getElementById("projects-status");
    const projectsPaginationEl = document.getElementById("projects-pagination");
    const paginationInfoEl = document.getElementById("pagination-info");
    const loadMoreBtn = document.getElementById("load-more-btn");
    const searchInputEl = document.getElementById("project-search");
    const clearSearchBtn = document.getElementById("clear-search");
    const filterBtns = document.querySelectorAll(".filter-btn");
    const ghRepoCountEl = document.getElementById("gh-repo-count");
    const ghStarCountEl = document.getElementById("gh-star-count");

    // Contact DOM
    const contactFormEl = document.getElementById("contact-form");
    const submitBtnEl = document.getElementById("contact-submit-btn");
    const formFeedbackEl = document.getElementById("form-feedback");

    // Footer year
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
        yearEl.textContent = String(new Date().getFullYear());
    }

    /* =====================================================
       UTILITIES
    ===================================================== */
    function escapeHtml(str) {
        if (str == null) return "";
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function sanitizeExternalUrl(url) {
        if (!url || typeof url !== "string") return null;
        const trimmed = url.trim();
        if (!trimmed) return null;
        try {
            const parsed = new URL(trimmed);
            if (parsed.protocol === "https:" || parsed.protocol === "http:") {
                return parsed.href;
            }
        } catch {
            return null;
        }
        return null;
    }

    function cleanDescription(desc) {
        if (!desc || typeof desc !== "string") return "";
        return desc.replace(/\*\*/g, "").trim();
    }

    /* =====================================================
       1. INTRO SCREEN TRANSITION
    ===================================================== */
    let introTimer = null;
    let introDismissed = false;

    function showMainSite(immediate = false) {
        if (introDismissed) return;
        introDismissed = true;
        if (introTimer) clearTimeout(introTimer);

        const revealSite = () => {
            if (introEl) introEl.style.display = "none";
            if (realSiteEl) {
                realSiteEl.classList.remove("site-hidden");
                realSiteEl.style.display = "block";
            }
            initAfterSiteVisible();
        };

        if (immediate || prefersReducedMotion || !introEl) {
            revealSite();
            return;
        }

        introEl.classList.add("smooth-out");
        setTimeout(revealSite, 580);
    }

    if (skipIntroBtn) {
        skipIntroBtn.addEventListener("click", () => showMainSite(true));
    }

    document.addEventListener("keydown", (e) => {
        if (!introDismissed && (e.key === "Escape" || e.key === "Enter")) {
            showMainSite(true);
        }
    });

    window.addEventListener("DOMContentLoaded", () => {
        // Start fetching GitHub repos immediately in background while intro plays
        fetchGitHubRepos();

        if (prefersReducedMotion || window.location.hash) {
            showMainSite(true);
        } else {
            introTimer = setTimeout(() => showMainSite(false), 1850);
        }
    });

    function initAfterSiteVisible() {
        updateNavIndicator();
        initScrollAnimations();
        initTypingAnimation();
        initCursorGlow();
        initMagneticEffects();

        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                setTimeout(() => scrollToSection(target), 60);
            }
        }
    }

    /* =====================================================
       2. TYPING ROLE ANIMATION
    ===================================================== */
    function initTypingAnimation() {
        if (!typedRoleEl) return;
        const roles = [
            "Full Stack Developer",
            "Frontend Developer",
            "Backend Developer",
            "UI/UX Designer"
        ];

        if (prefersReducedMotion) {
            typedRoleEl.textContent = roles[0];
            return;
        }

        let roleIdx = 0;
        let charIdx = roles[0].length;
        let isDeleting = true;

        function tick() {
            const currentRole = roles[roleIdx];
            if (isDeleting) {
                charIdx--;
                typedRoleEl.textContent = currentRole.slice(0, charIdx);
                if (charIdx <= 0) {
                    isDeleting = false;
                    roleIdx = (roleIdx + 1) % roles.length;
                    setTimeout(tick, 320);
                    return;
                }
                setTimeout(tick, 42);
            } else {
                charIdx++;
                typedRoleEl.textContent = currentRole.slice(0, charIdx);
                if (charIdx >= currentRole.length) {
                    isDeleting = true;
                    setTimeout(tick, 1750);
                    return;
                }
                setTimeout(tick, 75);
            }
        }

        setTimeout(tick, 1600);
    }

    /* =====================================================
       3. NAVIGATION, INDICATOR & MOBILE HAMBURGER
    ===================================================== */
    function getNavItems() {
        return Array.from(document.querySelectorAll("#nav-list li"));
    }

    function getMobileNavItems() {
        return Array.from(document.querySelectorAll(".mobile-nav-list li"));
    }

    function updateNavIndicator() {
        if (!navListEl || !navIndicatorEl) return;
        const activeItem = navListEl.querySelector("li.active");
        if (!activeItem || activeItem.offsetWidth === 0) {
            navIndicatorEl.style.opacity = "0";
            return;
        }
        navIndicatorEl.style.opacity = "1";
        navIndicatorEl.style.width = `${activeItem.offsetWidth}px`;
        navIndicatorEl.style.transform = `translateX(${activeItem.offsetLeft - 4}px)`;
    }

    function setActiveNav(sectionId) {
        getNavItems().forEach((li) => {
            li.classList.toggle("active", li.dataset.section === sectionId);
        });
        getMobileNavItems().forEach((li) => {
            li.classList.toggle("active", li.dataset.section === sectionId);
        });
        updateNavIndicator();
    }

    function scrollToSection(targetEl) {
        if (!targetEl) return;
        const headerOffset = 88;
        const y = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({
            top: Math.max(0, y),
            behavior: prefersReducedMotion ? "auto" : "smooth"
        });
    }

    function closeMobileMenu() {
        if (!hamburgerBtn || !mobileDrawerEl) return;
        hamburgerBtn.setAttribute("aria-expanded", "false");
        mobileDrawerEl.setAttribute("aria-hidden", "true");
        mobileDrawerEl.classList.remove("open");
    }

    if (hamburgerBtn && mobileDrawerEl) {
        hamburgerBtn.addEventListener("click", () => {
            const expanded = hamburgerBtn.getAttribute("aria-expanded") === "true";
            hamburgerBtn.setAttribute("aria-expanded", String(!expanded));
            mobileDrawerEl.setAttribute("aria-hidden", String(expanded));
            mobileDrawerEl.classList.toggle("open", !expanded);
        });

        document.addEventListener("click", (e) => {
            if (
                mobileDrawerEl.classList.contains("open") &&
                !mobileDrawerEl.contains(e.target) &&
                !hamburgerBtn.contains(e.target)
            ) {
                closeMobileMenu();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closeMobileMenu();
        });
    }

    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (e) => {
            const href = anchor.getAttribute("href");
            if (!href || href === "#") return;
            const target = document.querySelector(href);
            if (!target) return;
            e.preventDefault();
            closeMobileMenu();
            const id = target.getAttribute("id");
            if (id) {
                scrollSpyLockedUntil = Date.now() + 900;
                setActiveNav(id);
            }
            scrollToSection(target);
        });
    });

    window.addEventListener("scroll", () => {
        if (headerEl) {
            headerEl.classList.toggle("scrolled", window.scrollY > 30);
        }

        if (Date.now() < scrollSpyLockedUntil) {
            return;
        }

        const sections = document.querySelectorAll("main section[id]");
        const scrollProbe = window.scrollY + 180;
        let currentId = "home";

        sections.forEach((sec) => {
            if (scrollProbe >= sec.offsetTop) {
                currentId = sec.getAttribute("id");
            }
        });

        // If scrolled to the very bottom, highlight Contact
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
            currentId = "contact";
        }

        setActiveNav(currentId);
    }, { passive: true });

    window.addEventListener("resize", () => {
        updateNavIndicator();
        if (window.innerWidth > 960) closeMobileMenu();
    });

    /* =====================================================
       4. GSAP ANIMATIONS, CURSOR GLOW & MAGNETIC HOVER
    ===================================================== */
    function initScrollAnimations() {
        if (animationsInitialized || prefersReducedMotion) return;
        if (typeof window.gsap === "undefined") return;

        animationsInitialized = true;
        const gsap = window.gsap;

        if (typeof window.ScrollTrigger !== "undefined") {
            gsap.registerPlugin(window.ScrollTrigger);
        }

        // Hero Entrance
        gsap.from(".hero-stagger", {
            y: 24,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: "power3.out",
            clearProps: "transform,opacity"
        });

        // Use IntersectionObserver + GSAP + scroll safety sweep so fast jumps never leave elements hidden
        if ("IntersectionObserver" in window) {
            const revealTargets = Array.from(document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right"));
            const revealedSet = new WeakSet();

            const revealElement = (el) => {
                if (revealedSet.has(el)) return;
                revealedSet.add(el);
                const fromVars = el.classList.contains("reveal-left")
                    ? { x: -26, opacity: 0 }
                    : el.classList.contains("reveal-right")
                        ? { x: 26, opacity: 0 }
                        : { y: 22, opacity: 0 };

                gsap.fromTo(el, fromVars, {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    duration: 0.45,
                    ease: "power2.out",
                    clearProps: "transform,opacity"
                });
            };

            revealTargets.forEach((el) => {
                if (el.getBoundingClientRect().top > window.innerHeight * 0.96) {
                    el.style.opacity = "0";
                } else {
                    revealedSet.add(el);
                }
            });

            const singleObserver = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (!entry.isIntersecting) return;
                        singleObserver.unobserve(entry.target);
                        revealElement(entry.target);
                    });
                },
                { threshold: 0.04 }
            );
            revealTargets.forEach((el) => {
                if (!revealedSet.has(el)) singleObserver.observe(el);
            });

            const gridEntries = [];
            const gridSelectors = [".skills-categories-grid", ".achievements-grid", ".services-grid"];
            gridSelectors.forEach((selector) => {
                const grid = document.querySelector(selector);
                if (!grid) return;
                const cards = Array.from(grid.querySelectorAll(".reveal-card"));
                if (!cards.length) return;

                if (grid.getBoundingClientRect().top > window.innerHeight * 0.96) {
                    cards.forEach((c) => { c.style.opacity = "0"; });
                    const entryObj = { grid, cards, done: false };
                    gridEntries.push(entryObj);

                    const gridObserver = new IntersectionObserver(
                        (entries) => {
                            entries.forEach((entry) => {
                                if (!entry.isIntersecting || entryObj.done) return;
                                entryObj.done = true;
                                gridObserver.unobserve(grid);
                                gsap.fromTo(
                                    cards,
                                    { y: 22, opacity: 0 },
                                    {
                                        y: 0,
                                        opacity: 1,
                                        duration: 0.42,
                                        stagger: 0.06,
                                        ease: "power2.out",
                                        clearProps: "transform,opacity"
                                    }
                                );
                            });
                        },
                        { threshold: 0.04 }
                    );
                    gridObserver.observe(grid);
                }
            });

            // Safety sweep on scroll: if a fast jump skipped past an element above viewport, reveal it immediately
            window.addEventListener("scroll", () => {
                const cutoff = window.innerHeight * 0.96;
                revealTargets.forEach((el) => {
                    if (!revealedSet.has(el) && el.getBoundingClientRect().top <= cutoff) {
                        singleObserver.unobserve(el);
                        revealElement(el);
                    }
                });
                gridEntries.forEach((entryObj) => {
                    if (!entryObj.done && entryObj.grid.getBoundingClientRect().top <= cutoff) {
                        entryObj.done = true;
                        gsap.fromTo(
                            entryObj.cards,
                            { y: 22, opacity: 0 },
                            {
                                y: 0,
                                opacity: 1,
                                duration: 0.42,
                                stagger: 0.06,
                                ease: "power2.out",
                                clearProps: "transform,opacity"
                            }
                        );
                    }
                });
            }, { passive: true });
        }
    }

    function initCursorGlow() {
        if (!cursorGlowEl || !isFinePointer || prefersReducedMotion) return;

        let active = false;
        window.addEventListener("pointermove", (e) => {
            if (!active) {
                cursorGlowEl.style.opacity = "1";
                active = true;
            }
            cursorGlowEl.style.left = `${e.clientX}px`;
            cursorGlowEl.style.top = `${e.clientY}px`;
        }, { passive: true });

        document.addEventListener("mouseleave", () => {
            cursorGlowEl.style.opacity = "0";
            active = false;
        });
    }

    function initMagneticEffects() {
        if (!isFinePointer || prefersReducedMotion) return;
        document.querySelectorAll(".magnetic").forEach((btn) => {
            btn.addEventListener("pointermove", (e) => {
                const rect = btn.getBoundingClientRect();
                const dx = (e.clientX - rect.left - rect.width / 2) * 0.18;
                const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
                btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
            });
            btn.addEventListener("pointerleave", () => {
                btn.style.transform = "";
            });
        });
    }

    function attachCardTilt(cardEl) {
        if (!isFinePointer || prefersReducedMotion) return;
        cardEl.addEventListener("pointermove", (e) => {
            const rect = cardEl.getBoundingClientRect();
            const px = (e.clientX - rect.left) / rect.width - 0.5;
            const py = (e.clientY - rect.top) / rect.height - 0.5;
            const rotY = (px * 8).toFixed(2);
            const rotX = (-py * 8).toFixed(2);
            cardEl.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-5px)`;
        });
        cardEl.addEventListener("pointerleave", () => {
            cardEl.style.transform = "";
        });
    }

    /* =====================================================
       5. GITHUB REST API PROJECTS INTEGRATION
    ===================================================== */
    function renderLoadingSkeletons() {
        if (!projectsGridEl) return;
        projectsStatusEl.innerHTML = "";
        projectsPaginationEl.hidden = true;
        projectsGridEl.innerHTML = Array.from({ length: 6 })
            .map(() => `
                <div class="skeleton-card" aria-hidden="true">
                    <div class="skeleton-box sk-thumb"></div>
                    <div class="skeleton-box sk-title"></div>
                    <div class="skeleton-box sk-line"></div>
                    <div class="skeleton-box sk-line short"></div>
                    <div class="skeleton-box sk-btns"></div>
                </div>
            `)
            .join("");
    }

    function renderRepoError(message) {
        if (!projectsGridEl || !projectsStatusEl) return;
        projectsGridEl.innerHTML = "";
        projectsPaginationEl.hidden = true;
        projectsStatusEl.innerHTML = `
            <div class="glass-card status-card">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <h3>Unable to Load GitHub Repositories</h3>
                <p>${escapeHtml(message)}</p>
                <div class="pagination-actions">
                    <button type="button" id="retry-github-btn" class="btn-home1">
                        <i class="fa-solid fa-rotate-right"></i> Retry Fetching Repositories
                    </button>
                    <a href="https://github.com/${GITHUB_USERNAME}?tab=repositories"
                       target="_blank"
                       rel="noopener noreferrer"
                       class="btn-home2">
                        <i class="fa-brands fa-github"></i> Open GitHub Profile
                    </a>
                </div>
            </div>
        `;
        const retryBtn = document.getElementById("retry-github-btn");
        if (retryBtn) {
            retryBtn.addEventListener("click", () => fetchGitHubRepos(true));
        }
    }

    function getRepoCategories(repo) {
        const categories = new Set();
        const mapped = REPO_CATEGORY_MAP[repo.name];
        if (Array.isArray(mapped)) {
            mapped.forEach((c) => categories.add(c));
        }

        const lang = (repo.language || "").toLowerCase();
        const desc = (repo.description || "").toLowerCase();
        const topics = Array.isArray(repo.topics) ? repo.topics.join(" ").toLowerCase() : "";
        const combined = `${lang} ${desc} ${topics}`;

        if (lang === "javascript" || combined.includes("javascript")) categories.add("JavaScript");
        if (combined.includes("react") || combined.includes("next")) categories.add("React");
        if (combined.includes("full-stack") || combined.includes("full stack") || (combined.includes("node") && combined.includes("react"))) {
            categories.add("Full Stack");
        }
        if (lang === "html" || lang === "css" || lang === "typescript" || combined.includes("frontend") || combined.includes("tailwind")) {
            categories.add("Frontend");
        }
        if (combined.includes("node") || combined.includes("express") || combined.includes("django") || combined.includes("mongodb") || combined.includes("backend") || combined.includes("python")) {
            categories.add("Backend");
        }

        return Array.from(categories);
    }

    function scoreRepoPriority(repo) {
        let score = 0;
        if (sanitizeExternalUrl(repo.homepage)) score += 30;
        if (cleanDescription(repo.description)) score += 20;
        score += (repo.stargazers_count || 0) * 8;
        if (repo.language) score += 5;
        return score;
    }

    function applyProjectFilters() {
        const q = searchQuery.trim().toLowerCase();

        filteredRepos = allRepos.filter((repo) => {
            const categories = getRepoCategories(repo);
            const matchesCategory = activeFilter === "All" || categories.includes(activeFilter);
            if (!matchesCategory) return false;

            if (!q) return true;

            const name = (repo.name || "").toLowerCase();
            const desc = (repo.description || "").toLowerCase();
            const lang = (repo.language || "").toLowerCase();
            const topics = Array.isArray(repo.topics) ? repo.topics.join(" ").toLowerCase() : "";
            return (
                name.includes(q) ||
                desc.includes(q) ||
                lang.includes(q) ||
                topics.includes(q) ||
                categories.some((c) => c.toLowerCase().includes(q))
            );
        });

        renderProjects();
    }

    function renderProjects() {
        if (!projectsGridEl || !projectsStatusEl) return;

        if (filteredRepos.length === 0) {
            projectsGridEl.innerHTML = "";
            projectsPaginationEl.hidden = true;
            projectsStatusEl.innerHTML = `
                <div class="glass-card status-card">
                    <i class="fa-solid fa-folder-open"></i>
                    <h3>No Matching Repositories Found</h3>
                    <p>No repositories matched your current filter or search query.</p>
                    <button type="button" id="reset-filters-btn" class="btn-home2">
                        <i class="fa-solid fa-filter-circle-xmark"></i> Reset Filters
                    </button>
                </div>
            `;
            const resetBtn = document.getElementById("reset-filters-btn");
            if (resetBtn) {
                resetBtn.addEventListener("click", () => {
                    activeFilter = "All";
                    searchQuery = "";
                    visibleCount = PAGE_SIZE;
                    if (searchInputEl) searchInputEl.value = "";
                    if (clearSearchBtn) clearSearchBtn.hidden = true;
                    filterBtns.forEach((b) => {
                        const isAll = b.dataset.filter === "All";
                        b.classList.toggle("active", isAll);
                        b.setAttribute("aria-selected", String(isAll));
                    });
                    applyProjectFilters();
                });
            }
            return;
        }

        projectsStatusEl.innerHTML = "";
        const slice = filteredRepos.slice(0, visibleCount);

        projectsGridEl.innerHTML = slice
            .map((repo) => {
                const safeName = escapeHtml(repo.name);
                const rawDesc = cleanDescription(repo.description);
                const hasDesc = rawDesc.length > 0;
                const descHtml = hasDesc
                    ? escapeHtml(rawDesc)
                    : "No repository description provided on GitHub.";
                const repoUrl = sanitizeExternalUrl(repo.html_url) || `https://github.com/${GITHUB_USERNAME}/${encodeURIComponent(repo.name)}`;
                const demoUrl = sanitizeExternalUrl(repo.homepage);
                const ogThumbUrl = `https://opengraph.githubassets.com/1/${GITHUB_USERNAME}/${encodeURIComponent(repo.name)}`;
                const stars = Number(repo.stargazers_count) || 0;
                const forks = Number(repo.forks_count) || 0;

                // Badges: Primary GitHub language + real topics (max 3) + category indicator if useful
                const badges = [];
                if (repo.language) {
                    badges.push(`<span class="tech-badge lang-primary"><i class="fa-solid fa-code"></i> ${escapeHtml(repo.language)}</span>`);
                }
                if (Array.isArray(repo.topics)) {
                    repo.topics.slice(0, 3).forEach((t) => {
                        badges.push(`<span class="tech-badge">${escapeHtml(t)}</span>`);
                    });
                }
                if (!repo.language && (!repo.topics || repo.topics.length === 0)) {
                    badges.push(`<span class="tech-badge">GitHub Repository</span>`);
                }

                return `
                    <article class="project-card">
                        <div class="project-thumb-wrap">
                            <img src="${ogThumbUrl}"
                                 alt="${safeName} GitHub preview"
                                 loading="lazy"
                                 onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                            <div class="project-thumb-fallback" style="display: none;">
                                <i class="fa-brands fa-github"></i>
                                <span>${safeName}</span>
                            </div>
                            <div class="project-stats-overlay">
                                <span class="stat-pill" title="GitHub Stars">
                                    <i class="fa-solid fa-star"></i> ${stars}
                                </span>
                                ${forks > 0 ? `<span class="stat-pill" title="GitHub Forks"><i class="fa-solid fa-code-fork"></i> ${forks}</span>` : ""}
                            </div>
                        </div>

                        <div class="project-card-body">
                            <div class="project-title-row">
                                <h3>${safeName}</h3>
                            </div>
                            <p class="project-desc ${hasDesc ? "" : "is-empty"}">${descHtml}</p>
                            <div class="project-badges">${badges.join("")}</div>
                            <div class="btns">
                                <a href="${escapeHtml(repoUrl)}"
                                   target="_blank"
                                   rel="noopener noreferrer"
                                   class="proj-btn proj-btn-repo">
                                    <i class="fa-brands fa-github"></i> View Repository
                                </a>
                                ${demoUrl ? `
                                    <a href="${escapeHtml(demoUrl)}"
                                       target="_blank"
                                       rel="noopener noreferrer"
                                       class="proj-btn proj-btn-demo">
                                        <i class="fa-solid fa-arrow-up-right-from-square"></i> Live Demo
                                    </a>
                                ` : ""}
                            </div>
                        </div>
                    </article>
                `;
            })
            .join("");

        // Attach 3D tilt + GSAP stagger entrance on visible cards
        const renderedCards = Array.from(projectsGridEl.querySelectorAll(".project-card"));
        renderedCards.forEach(attachCardTilt);

        if (!prefersReducedMotion && typeof window.gsap !== "undefined") {
            window.gsap.from(renderedCards, {
                y: 22,
                opacity: 0,
                duration: 0.45,
                stagger: 0.06,
                ease: "power2.out",
                clearProps: "transform,opacity"
            });
        }

        // Update Pagination
        const total = filteredRepos.length;
        const shown = slice.length;
        projectsPaginationEl.hidden = total <= PAGE_SIZE && shown === total;
        if (!projectsPaginationEl.hidden) {
            paginationInfoEl.textContent = `Showing ${shown} of ${total} repositories`;
            if (loadMoreBtn) {
                loadMoreBtn.hidden = shown >= total;
            }
        }

        if (typeof window.ScrollTrigger !== "undefined") {
            window.ScrollTrigger.refresh();
        }
    }

    async function fetchGitHubRepos(forceRefresh = false) {
        renderLoadingSkeletons();

        if (!forceRefresh) {
            try {
                const cachedRaw = sessionStorage.getItem(GITHUB_CACHE_KEY);
                if (cachedRaw) {
                    const cached = JSON.parse(cachedRaw);
                    if (cached && Array.isArray(cached.repos) && Date.now() - cached.timestamp < GITHUB_CACHE_TTL_MS) {
                        hydrateRepos(cached.repos);
                        return;
                    }
                }
            } catch {
                // Ignore storage errors
            }
        }

        try {
            const response = await fetch(GITHUB_REPOS_API, {
                headers: { Accept: "application/vnd.github+json" }
            });

            if (!response.ok) {
                const rateRemaining = response.headers.get("X-RateLimit-Remaining");
                if (response.status === 403 && rateRemaining === "0") {
                    throw new Error("GitHub API rate limit reached for this IP. Please try again in a few minutes or view all repositories directly on GitHub.");
                }
                throw new Error(`GitHub API responded with status ${response.status}.`);
            }

            const data = await response.json();
            if (!Array.isArray(data)) {
                throw new Error("Unexpected response format from GitHub API.");
            }

            try {
                sessionStorage.setItem(
                    GITHUB_CACHE_KEY,
                    JSON.stringify({ timestamp: Date.now(), repos: data })
                );
            } catch {
                // Ignore storage quota errors
            }

            hydrateRepos(data);
        } catch (err) {
            renderRepoError(err.message || "Network error while fetching GitHub repositories.");
        }
    }

    function hydrateRepos(repos) {
        allRepos = [...repos].sort((a, b) => {
            const scoreDiff = scoreRepoPriority(b) - scoreRepoPriority(a);
            if (scoreDiff !== 0) return scoreDiff;
            return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
        });

        const totalStars = allRepos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0);
        if (ghRepoCountEl) ghRepoCountEl.textContent = String(allRepos.length);
        if (ghStarCountEl) ghStarCountEl.textContent = String(totalStars);

        visibleCount = PAGE_SIZE;
        applyProjectFilters();
    }

    // Search & Filter Listeners
    if (searchInputEl) {
        searchInputEl.addEventListener("input", () => {
            searchQuery = searchInputEl.value;
            if (clearSearchBtn) {
                clearSearchBtn.hidden = searchQuery.length === 0;
            }
            visibleCount = PAGE_SIZE;
            applyProjectFilters();
        });
    }

    if (clearSearchBtn && searchInputEl) {
        clearSearchBtn.addEventListener("click", () => {
            searchInputEl.value = "";
            searchQuery = "";
            clearSearchBtn.hidden = true;
            visibleCount = PAGE_SIZE;
            applyProjectFilters();
            searchInputEl.focus();
        });
    }

    filterBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterBtns.forEach((b) => {
                b.classList.remove("active");
                b.setAttribute("aria-selected", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-selected", "true");
            activeFilter = btn.dataset.filter || "All";
            visibleCount = PAGE_SIZE;
            applyProjectFilters();
        });
    });

    if (loadMoreBtn) {
        loadMoreBtn.addEventListener("click", () => {
            visibleCount += PAGE_SIZE;
            renderProjects();
        });
    }

    /* =====================================================
       6. COPY EMAIL & REAL CONTACT FORM SUBMISSION
    ===================================================== */
    document.querySelectorAll(".copy-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
            const text = btn.getAttribute("data-copy");
            if (!text) return;
            try {
                await navigator.clipboard.writeText(text);
                const icon = btn.querySelector("i");
                if (icon) {
                    icon.className = "fa-solid fa-check";
                    setTimeout(() => {
                        icon.className = "fa-regular fa-copy";
                    }, 1800);
                }
            } catch {
                // Fallback prompt-free silent fail
            }
        });
    });

    function setFieldError(inputId, errorId, message) {
        const input = document.getElementById(inputId);
        const err = document.getElementById(errorId);
        if (input) input.classList.toggle("invalid", Boolean(message));
        if (err) err.textContent = message || "";
    }

    function validateContactForm() {
        const nameVal = (document.getElementById("contact-name")?.value || "").trim();
        const emailVal = (document.getElementById("contact-email")?.value || "").trim();
        const subjectVal = (document.getElementById("contact-subject")?.value || "").trim();
        const messageVal = (document.getElementById("contact-message")?.value || "").trim();

        let valid = true;

        if (nameVal.length < 2) {
            setFieldError("contact-name", "error-name", "Please enter your name (at least 2 characters).");
            valid = false;
        } else {
            setFieldError("contact-name", "error-name", "");
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(emailVal)) {
            setFieldError("contact-email", "error-email", "Please enter a valid email address.");
            valid = false;
        } else {
            setFieldError("contact-email", "error-email", "");
        }

        if (subjectVal.length < 3) {
            setFieldError("contact-subject", "error-subject", "Please enter a subject (at least 3 characters).");
            valid = false;
        } else {
            setFieldError("contact-subject", "error-subject", "");
        }

        if (messageVal.length < 10) {
            setFieldError("contact-message", "error-message", "Please write a message of at least 10 characters.");
            valid = false;
        } else {
            setFieldError("contact-message", "error-message", "");
        }

        return { valid, nameVal, emailVal, subjectVal, messageVal };
    }

    function showFormFeedback(type, htmlContent) {
        if (!formFeedbackEl) return;
        formFeedbackEl.hidden = false;
        formFeedbackEl.className = `form-feedback ${type}`;
        formFeedbackEl.innerHTML = htmlContent;
    }

    function buildMailtoHref(name, email, subject, message) {
        const body = `Name: ${name}\nEmail: ${email}\n\n${message}`;
        return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    if (contactFormEl) {
        ["contact-name", "contact-email", "contact-subject", "contact-message"].forEach((id) => {
            const el = document.getElementById(id);
            if (el) {
                el.addEventListener("input", () => {
                    const errId = id.replace("contact-", "error-");
                    setFieldError(id, errId, "");
                });
            }
        });

        contactFormEl.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (formFeedbackEl) formFeedbackEl.hidden = true;

            const { valid, nameVal, emailVal, subjectVal, messageVal } = validateContactForm();
            if (!valid) return;

            const mailtoFallback = buildMailtoHref(nameVal, emailVal, subjectVal, messageVal);

            // FormSubmit AJAX requires an HTTP/HTTPS origin
            if (window.location.protocol === "file:") {
                showFormFeedback(
                    "error",
                    `<strong>Direct email service requires HTTP/HTTPS hosting.</strong><br>You can send your message directly using your email app below:<br><a class="fallback-mailto-btn" href="${escapeHtml(mailtoFallback)}"><i class="fa-solid fa-envelope"></i> Open in Email App</a>`
                );
                return;
            }

            const originalBtnHtml = submitBtnEl ? submitBtnEl.innerHTML : "";
            if (submitBtnEl) {
                submitBtnEl.disabled = true;
                submitBtnEl.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Sending...</span>`;
            }

            try {
                const honeyVal = contactFormEl.querySelector('input[name="_honey"]')?.value || "";
                const response = await fetch(CONTACT_ENDPOINT, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Accept: "application/json"
                    },
                    body: JSON.stringify({
                        name: nameVal,
                        email: emailVal,
                        _replyto: emailVal,
                        _subject: `Portfolio Contact: ${subjectVal}`,
                        subject: subjectVal,
                        message: messageVal,
                        _honey: honeyVal,
                        _template: "table"
                    })
                });

                const result = await response.json().catch(() => ({}));
                const isSuccess =
                    response.ok &&
                    (result.success === true || result.success === "true");

                if (!isSuccess) {
                    const serverMsg = result.message || `Submission failed (HTTP ${response.status}).`;
                    throw new Error(serverMsg);
                }

                showFormFeedback(
                    "success",
                    `<i class="fa-solid fa-circle-check"></i> <strong>Message sent successfully!</strong> Thank you, ${escapeHtml(nameVal)}. I will get back to you soon.`
                );
                contactFormEl.reset();
            } catch (err) {
                const reason = escapeHtml(err.message || "Unable to reach the mail service right now.");
                showFormFeedback(
                    "error",
                    `<i class="fa-solid fa-circle-exclamation"></i> <strong>Message could not be delivered:</strong> ${reason}<br><a class="fallback-mailto-btn" href="${escapeHtml(mailtoFallback)}"><i class="fa-solid fa-envelope"></i> Send via Email App Instead</a>`
                );
            } finally {
                if (submitBtnEl) {
                    submitBtnEl.disabled = false;
                    submitBtnEl.innerHTML = originalBtnHtml;
                }
            }
        });
    }
})();
