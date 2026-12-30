// Redirect stub bootstrap: same-origin external script allowed by CSP script-src 'self'.
(function () {
    function runStubRedirect() {
        var current = document.currentScript
        var fallback = document.querySelector('script[data-redirect-target]')
        // Prefer the script that triggered execution; fall back for deferred/SPA runs.
        var target =
            (current && current.dataset.redirectTarget) || (fallback && fallback.dataset.redirectTarget)
        if (!target || target.charAt(0) !== '/' || target.indexOf('//') === 0) return
        var here = window.location.pathname
        var herePath = here
        try { herePath = decodeURIComponent(here) } catch (_) {}
        // Never redirect to the path we are already on.
        if (herePath.replace(/\/+$/, '') === target.replace(/\/+$/, '')) return
        // Fire at most once per (target, stub URL) pair across script re-runs and page-load.
        var key = target + here
        if (window.__huatLastStubTarget === key) return
        window.__huatLastStubTarget = key
        try { window.location.replace(target) } catch (_) {}
    }
    runStubRedirect()
    document.addEventListener('astro:page-load', runStubRedirect)
})()
