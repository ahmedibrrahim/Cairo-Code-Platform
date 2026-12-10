/**
 * Cairo Coding Playground - direct download of Cairo Code Agent
 * Make Some Stuff (makesomestuff.org)
 *
 * Finds the newest Cairo Code Agent release on GitHub and the right installer
 * for this computer, so the "Download" button starts the download at once
 * instead of sending learners to the GitHub releases page.
 *
 *  - Newest release: asks GitHub's public API for the latest releases
 *    (pre-releases included, drafts are never visible). A new release shows up
 *    by itself; the answer is kept for 30 minutes in this browser tab.
 *  - This computer: Windows, macOS (Apple chip or Intel) or Linux, guessed from
 *    the browser. The learner can pick another one.
 *  - If GitHub can't be reached (offline, or too many requests from one school
 *    network), the button opens the releases page instead.
 *
 * Use:
 *   CairoDownload.detect()   -> Promise of a platform id, e.g. 'mac-arm'
 *   CairoDownload.latest()   -> Promise of { version, page, files: { id: { url, name, size } } } or null
 *   CairoDownload.PLATFORMS  -> [{ id, label, short, hint }]
 */
var CairoDownload = (function () {
    'use strict';

    var REPO = 'ahmedibrrahim/Cairo-Code-Agent';
    var API = 'https://api.github.com/repos/' + REPO + '/releases?per_page=10';
    var PAGE = 'https://github.com/' + REPO + '/releases';
    var CACHE_KEY = 'cairoAgentRelease';
    var CACHE_MS = 30 * 60 * 1000;

    // How each installer is recognised among a release's files.
    // (Names look like Cairo-Code-Agent-1.0.2-mac-arm64.dmg.)
    var PLATFORMS = [
        { id: 'win',       label: 'Windows',               short: 'Windows',
          match: /win.*\.exe$/i,
          hint: 'Open the downloaded file. If Windows says it protected your PC, click "More info", then "Run anyway".' },
        { id: 'mac-arm',   label: 'macOS (Apple chip: M1 to M4)', short: 'Mac (Apple chip)',
          match: /mac.*arm64.*\.dmg$/i,
          hint: 'Open the file and drag Cairo Code Agent into Applications. The first time, right-click the app and choose Open.' },
        { id: 'mac-intel', label: 'macOS (Intel chip)',    short: 'Mac (Intel)',
          match: /mac.*(x64|x86_64|intel).*\.dmg$/i,
          hint: 'Open the file and drag Cairo Code Agent into Applications. The first time, right-click the app and choose Open.' },
        { id: 'linux-deb', label: 'Linux (Ubuntu, Debian: .deb)', short: 'Linux (.deb)',
          match: /\.deb$/i,
          hint: 'Open the file to install it, or run: sudo apt install ./<the file>.deb' },
        { id: 'linux-appimage', label: 'Linux (other: AppImage)', short: 'Linux (AppImage)',
          match: /\.AppImage$/i,
          hint: 'Allow the file to run as a program (right-click > Properties), then open it.' }
    ];

    function byId(id) { for (var i = 0; i < PLATFORMS.length; i++) if (PLATFORMS[i].id === id) return PLATFORMS[i]; return null; }

    // ---------- Which computer is this? ----------

    /** True when the Mac's graphics chip is an Apple one (so it's an Apple-chip Mac). */
    function appleGpu() {
        try {
            var gl = document.createElement('canvas').getContext('webgl');
            var ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
            var name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
            if (/apple m\d|apple gpu/i.test(name)) return true;
            if (/intel|amd|radeon|nvidia/i.test(name)) return false;
        } catch (e) { /* no WebGL */ }
        return null;
    }

    function detect() {
        var ua = navigator.userAgent || '';
        var uad = navigator.userAgentData;
        var platform = (uad && uad.platform) || navigator.platform || '';
        var isMac = /mac/i.test(platform) || /Macintosh|Mac OS X/.test(ua);
        if (/win/i.test(platform) || /Windows/.test(ua)) return Promise.resolve('win');
        if (/linux|x11|cros/i.test(platform) || /Linux|X11|CrOS/.test(ua)) {
            return Promise.resolve('linux-deb');   // most learners' Linux is Ubuntu/Debian-based; AppImage is in the list
        }
        if (!isMac) return Promise.resolve('win');
        // Mac: Chrome and Edge can tell the chip directly; otherwise ask the graphics chip.
        if (uad && uad.getHighEntropyValues) {
            return uad.getHighEntropyValues(['architecture']).then(function (v) {
                if (v.architecture === 'arm') return 'mac-arm';
                if (v.architecture === 'x86') return appleGpu() === true ? 'mac-arm' : 'mac-intel';
                return appleGpu() === false ? 'mac-intel' : 'mac-arm';
            }).catch(function () { return appleGpu() === false ? 'mac-intel' : 'mac-arm'; });
        }
        // Most Macs sold since 2020 have an Apple chip.
        return Promise.resolve(appleGpu() === false ? 'mac-intel' : 'mac-arm');
    }

    // ---------- Newest release ----------

    function parts(tag) { return String(tag || '').replace(/^v/i, '').split(/[.\-+]/).map(function (x) { return /^\d+$/.test(x) ? +x : x; }); }
    /** Newer version first (1.0.10 > 1.0.9; 1.0.0 > 1.0.0-beta.1). */
    function compare(a, b) {
        var x = parts(a), y = parts(b);
        for (var i = 0; i < Math.max(x.length, y.length); i++) {
            var p = x[i], q = y[i];
            if (p === q) continue;
            if (p === undefined) return typeof q === 'number' ? 1 : -1;   // 1.0.0 vs 1.0.0.1 / 1.0.0-beta
            if (q === undefined) return typeof p === 'number' ? -1 : 1;
            if (typeof p === 'number' && typeof q === 'number') return q - p;
            if (typeof p === 'number') return -1;
            if (typeof q === 'number') return 1;
            return p < q ? 1 : -1;
        }
        return 0;
    }

    function pickFiles(assets) {
        var files = {};
        PLATFORMS.forEach(function (pl) {
            var hit = null;
            (assets || []).forEach(function (a) {
                if (hit || /\.blockmap$|\.yml$|SHA256/i.test(a.name)) return;
                if (pl.id === 'linux-deb' && /arm64|aarch64/i.test(a.name)) return;
                if (pl.id === 'linux-appimage' && /arm64|aarch64/i.test(a.name)) return;
                if (pl.match.test(a.name)) hit = a;
            });
            if (hit) files[pl.id] = { url: hit.browser_download_url, name: hit.name, size: hit.size };
        });
        return files;
    }

    var pending = null;
    function latest() {
        if (pending) return pending;
        try {
            var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || 'null');
            if (cached && Date.now() - cached.at < CACHE_MS) return (pending = Promise.resolve(cached.data));
        } catch (e) { /* no storage */ }

        var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        var timer = setTimeout(function () { if (controller) controller.abort(); }, 8000);
        pending = fetch(API, { headers: { Accept: 'application/vnd.github+json' }, signal: controller ? controller.signal : undefined })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (list) {
                if (!Array.isArray(list)) return null;
                var releases = list.filter(function (r) { return !r.draft; })
                    .sort(function (a, b) { return compare(a.tag_name, b.tag_name); });
                for (var i = 0; i < releases.length; i++) {
                    var files = pickFiles(releases[i].assets);
                    if (Object.keys(files).length) {
                        var data = { version: String(releases[i].tag_name).replace(/^v/i, ''), page: releases[i].html_url || PAGE,
                                     prerelease: !!releases[i].prerelease, files: files };
                        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) { }
                        return data;
                    }
                }
                return null;
            })
            .catch(function () { return null; })
            .finally(function () { clearTimeout(timer); });
        pending.then(function (d) { if (!d) pending = null; });   // try again next time
        return pending;
    }

    function size(bytes) {
        if (!bytes) return '';
        return bytes >= 1048576 ? Math.round(bytes / 1048576) + ' MB' : Math.max(1, Math.round(bytes / 1024)) + ' KB';
    }

    return { PLATFORMS: PLATFORMS, PAGE: PAGE, byId: byId, detect: detect, latest: latest, size: size, compare: compare };
})();
