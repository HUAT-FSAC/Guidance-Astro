;(function () {
    function runRedirects() {
        var nodes = document.querySelectorAll(
            'script[data-redirect-target]:not([data-redirect-done])'
        )
        for (var i = 0; i < nodes.length; i++) {
            var el = nodes[i]
            el.setAttribute('data-redirect-done', '1')
            var target = el.getAttribute('data-redirect-target')
            if (target && window.location.pathname !== target) {
                window.location.replace(target)
            }
        }
    }

    runRedirects()

    if (!window.__huatRedirectStubBound) {
        window.__huatRedirectStubBound = true
        document.addEventListener('astro:page-load', runRedirects)
    }
})()
