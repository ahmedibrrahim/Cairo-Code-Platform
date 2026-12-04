/**
 * Cairo Coding Playground - computer check
 * Make Some Stuff (makesomestuff.org)
 *
 * The playground sends programs to the board through a USB cable and the
 * Cairo Code Agent app, which runs only on computers (Windows, macOS, Linux).
 * On a phone or tablet this sends the visitor to a short page (computer.html)
 * that explains this, before the heavy editor starts loading.
 *
 * Loaded first in index.html, before anything else.
 * Inside the Cairo Code Agent app it does nothing.
 * Test on a desktop: open the page with ?phone=1 to see the phone page.
 * A computer wrongly taken for a phone: open the page with ?desktop=1 once.
 */
var CairoDevice = (function() {
    'use strict';

    var KEY = 'cairoForceDesktop';

    function isPhoneOrTablet() {
        var ua = navigator.userAgent || '';
        // Chrome and Edge say it directly.
        if (navigator.userAgentData && navigator.userAgentData.mobile) return true;
        // Phones and tablets name themselves in the browser's description.
        if (/Android|iPhone|iPad|iPod|Mobile|Silk|Kindle|BlackBerry|IEMobile|Opera Mini|webOS/i.test(ua)) return true;
        // iPads describe themselves as a Mac; real Macs have no touch screen.
        if (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) return true;
        // A screen with only touch (no mouse or trackpad at all).
        try {
            if (window.matchMedia &&
                !window.matchMedia('(any-pointer: fine)').matches &&
                !window.matchMedia('(any-hover: hover)').matches) return true;
        } catch (e) { /* old browser: treat as a computer */ }
        return false;
    }

    function param(name) {
        return new RegExp('[?&]' + name + '=1(&|$)').test(location.search);
    }

    function forcedDesktop() {
        try {
            if (param('desktop')) localStorage.setItem(KEY, '1');
            return localStorage.getItem(KEY) === '1';
        } catch (e) { return param('desktop'); }
    }

    /** True when this page should not open here. */
    function blocked() {
        if (location.protocol === 'cairo-app:') return false;      // inside the agent app
        if (param('phone')) return true;                             // testing
        if (forcedDesktop()) return false;
        return isPhoneOrTablet();
    }

    if (/(^|\/)(index\.html)?$/.test(location.pathname) && blocked()) {
        location.replace('computer.html');
    }

    return { isPhoneOrTablet: isPhoneOrTablet };
})();
