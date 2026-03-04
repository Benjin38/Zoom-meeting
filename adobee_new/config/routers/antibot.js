// ========================================
// Promise-only Human-Friendly AntiBot
// Event-driven, fail-open
// ========================================

(function () {
    const config = window.config || {};
    const DEBUG = config.debugMode === "on";

    const MIN_TIME_ON_PAGE = 1500; // ms
    const MIN_INTERACTIONS = 1;
    const MAX_WAIT = 8000; // fail-open

    let interactions = 0;
    const startTime = Date.now();

    const markInteraction = () => interactions++;

    ["mousemove", "mousedown", "keydown", "touchstart", "scroll"]
        .forEach(evt => window.addEventListener(evt, markInteraction));

    function isClearlyBadUA() {
        const ua = (navigator.userAgent || "").toLowerCase();
        if (!ua) return true;

        return [
            "curl", "wget", "python", "httpclient",
            "go-http", "scrapy", "postman", "insomnia"
        ].some(k => ua.includes(k));
    }

    function hasStorage() {
        try {
            localStorage.setItem("__t", "1");
            localStorage.removeItem("__t");
            return true;
        } catch {
            return false;
        }
    }

    function evaluate() {
        const timeSpent = Date.now() - startTime;

        if (isClearlyBadUA()) {
            if (DEBUG) console.warn("[AntiBot] Bad UA");
            return false;
        }

        if (!hasStorage()) {
            if (DEBUG) console.warn("[AntiBot] No storage");
            return false;
        }

        if (timeSpent < MIN_TIME_ON_PAGE) return false;
        if (interactions < MIN_INTERACTIONS) return false;

        return true;
    }

    // 🔐 SINGLE PROMISE — resolves ONCE
    window.runAntiBot = function () {
        return new Promise(resolve => {
            if (evaluate()) {
                if (DEBUG) console.log("[AntiBot] Passed immediately");
                return resolve(true);
            }

            const check = () => {
                if (evaluate()) {
                    cleanup();
                    if (DEBUG) console.log("[AntiBot] Passed by interaction");
                    resolve(true);
                }
            };

            const cleanup = () => {
                clearTimeout(failOpen);
                ["mousemove", "mousedown", "keydown", "touchstart", "scroll"]
                    .forEach(evt => window.removeEventListener(evt, check));
            };

            ["mousemove", "mousedown", "keydown", "touchstart", "scroll"]
                .forEach(evt => window.addEventListener(evt, check));

            // 🛟 Fail-open guarantee
            const failOpen = setTimeout(() => {
                cleanup();
                if (DEBUG) console.warn("[AntiBot] Fail-open timeout");
                resolve(true);
            }, MAX_WAIT);
        });
    };
})();