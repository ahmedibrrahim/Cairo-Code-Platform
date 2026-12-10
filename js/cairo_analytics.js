/**
 * Cairo Coding Playground - visitor statistics
 * Make Some Stuff (makesomestuff.org)
 *
 * Uses GoatCounter, a privacy-friendly service without cookies (so no cookie
 * banner): visits, countries, browsers, screen sizes, referring sites, plus
 * what learners do, as "events" such as upload-ok/Cairo_Robot_Kit_ESP32S3.
 * Dashboard: https://cairocode.goatcounter.com
 *
 * Runs only on the public website (code.makesomestuff.org). Nothing is sent
 * from the Cairo Code Agent app, from Live Server or from local copies.
 * Programs, file names and port names are never sent: only the event names below.
 *
 * Use: CairoAnalytics.event('upload-ok', boardId)
 *
 * Events sent by the playground:
 *   verify-ok/<board>   verify-fail/<board>   upload-ok/<board>   upload-fail/<board>
 *   agent-found         agent-missing         board-connected/<board>
 *   serial-monitor      serial-plotter        help-open
 *   download-agent/<computer>  the Download button was clicked (win, mac-arm, mac-intel, linux-deb, linux-appimage)
 *   load-time/<range>   how long the playground took to open, e.g. load-time/2-4s
 */
var CairoAnalytics = (function() {
    'use strict';

    // ---- Settings -------------------------------------------------------
    var SITE_HOSTS = ['code.makesomestuff.org'];
    // Your GoatCounter address + "/count". If you picked a different code
    // when signing up, change "cairocode" here (only this line).
    var GOATCOUNTER_URL = 'https://cairocode.goatcounter.com/count';
    // ---------------------------------------------------------------------

    var enabled = SITE_HOSTS.indexOf(location.hostname) !== -1 && location.protocol === 'https:';
    var waiting = [];        // events sent before GoatCounter's script has loaded
    var sentOnce = {};

    function addScript(src, attrs, onload) {
        var s = document.createElement('script');
        s.src = src;
        s.async = true;
        Object.keys(attrs || {}).forEach(function(k) {
            if (k === 'type') s.type = attrs[k]; else s.setAttribute(k, attrs[k]);
        });
        if (onload) s.onload = onload;
        document.head.appendChild(s);
    }

    function ready() { return !!(window.goatcounter && typeof window.goatcounter.count === 'function'); }

    function flush() {
        if (!ready()) return;
        while (waiting.length) {
            var e = waiting.shift();
            try { window.goatcounter.count({ path: e, title: e, event: true }); } catch (err) { /* never break the page */ }
        }
    }

    /** Counts one event, e.g. event('upload-ok', 'Cairo_Robot_Kit_ESP32S3'). */
    function event(name, detail) {
        if (!enabled) return;
        var path = String(name) + (detail ? '/' + String(detail).replace(/[^A-Za-z0-9_.-]/g, '_').slice(0, 60) : '');
        waiting.push(path);
        flush();
    }

    /** Like event(), but only the first time on this page. */
    function once(name, detail) {
        var key = name + '/' + (detail || '');
        if (sentOnce[key]) return;
        sentOnce[key] = true;
        event(name, detail);
    }

    if (enabled) {
        addScript('https://gc.zgo.at/count.js', { 'data-goatcounter': GOATCOUNTER_URL }, flush);

        // Clicks on any link to the agent's download page.
        document.addEventListener('click', function(e) {
            var a = e.target && e.target.closest && e.target.closest('a[href*="Cairo-Code-Agent/releases"]');
            if (a && a.id !== 'cw-dl') event('download-agent');   // the card's button counts itself, with the computer type
        }, true);

        // How long the page took to open (until everything loaded), in rough ranges.
        window.addEventListener('load', function() {
            setTimeout(function() {
                try {
                    var nav = performance.getEntriesByType('navigation')[0];
                    var ms = nav ? nav.loadEventStart : (performance.timing.loadEventStart - performance.timing.navigationStart);
                    if (!(ms > 0)) return;
                    var s = ms / 1000;
                    var range = s < 2 ? '0-2s' : s < 4 ? '2-4s' : s < 8 ? '4-8s' : s < 15 ? '8-15s' : '15s-plus';
                    event('load-time', range);
                } catch (e) { /* old browser */ }
            }, 0);
        });
    }

    return { event: event, once: once, enabled: enabled };
})();
