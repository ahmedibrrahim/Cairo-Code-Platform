/**
 * Cairo Coding Playground - "start Cairo Code Agent" reminder
 * Make Some Stuff (makesomestuff.org)
 *
 * When the online playground opens, a small card reminds the learner to run
 * the Cairo Code Agent app, which is needed to upload programs to the board.
 *
 *  - Not shown inside the Cairo Code Agent app (it's already connected).
 *  - Not shown when the agent is already running.
 *  - Closes by itself, with a "connected" message, when the agent starts
 *    while the card is open.
 *  - "Don't show this again" hides it for good in this browser.
 *  - The Download button downloads the newest installer for this computer
 *    straight away (see js/cairo_download.js); the learner can pick another one.
 *  - CairoWelcome.openDownload() opens the card from elsewhere (Help, the
 *    "agent isn't running" message), even after "Don't show this again".
 *
 * On a first visit the page doesn't look for the agent, so the browser doesn't
 * ask for permission before the learner knows why (see Code.autoDetect.init).
 */
'use strict';

var CairoWelcome = (function () {
    var HIDE_KEY = 'cairoWelcomeHidden';
    var root = null, timer = null, lastFocus = null;

    function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
    function set(key, v) { try { localStorage.setItem(key, v); } catch (e) { } }
    function seenAgentBefore() { return get('cairoAgentSeen') === '1'; }

    function build() {
        root = document.createElement('div');
        root.id = 'cairo-welcome';
        root.innerHTML =
            '<div class="cairo-dialog-card" role="dialog" aria-modal="true" aria-labelledby="cw-title" aria-describedby="cw-text">' +
            '  <div class="cairo-dialog-icon cw-icon" aria-hidden="true"><i class="fas fa-plug"></i></div>' +
            '  <div class="cairo-dialog-body">' +
            '    <h2 id="cw-title" class="cairo-dialog-title">Start Cairo Code Agent</h2>' +
            '    <p id="cw-text" class="cairo-dialog-message">To upload programs to your robot or board, open the free <b>Cairo Code Agent</b> app on this computer and leave it running. ' +
            'You can build with blocks without it.</p>' +
            '    <div class="cw-dl">' +
            '      <a class="cw-dl-btn" id="cw-dl" href="' + CairoDownload.PAGE + '" target="_blank" rel="noopener">' +
            '<i class="fas fa-download" aria-hidden="true"></i><span>Download for <b id="cw-os">your computer</b></span></a>' +
            '      <div class="cw-dl-meta"><span id="cw-ver">Finding the newest version…</span></div>' +
            '      <label class="cw-dl-pick">Not your computer?' +
            '        <select id="cw-os-select" aria-label="Choose your computer">' +
            CairoDownload.PLATFORMS.map(function (p) { return '<option value="' + p.id + '">' + p.label + '</option>'; }).join('') +
            '        </select></label>' +
            '      <p class="cw-dl-hint" id="cw-hint" hidden></p>' +
            '    </div>' +
            '    <p class="cw-links"><a href="#" id="cw-how">How to start it</a></p>' +
            '    <label class="cw-hide"><input type="checkbox" id="cw-hide"> Don\'t show this again</label>' +
            '  </div>' +
            '  <div class="cairo-dialog-actions">' +
            '    <button type="button" class="cairo-dialog-btn cairo-dialog-ok" id="cw-ok">Got it</button>' +
            '  </div>' +
            '</div>';
        document.body.appendChild(root);

        root.querySelector('#cw-ok').addEventListener('click', function () { close(); });
        setUpDownload();
        root.querySelector('#cw-how').addEventListener('click', function (e) {
            e.preventDefault();
            close();
            openHelpAtAgent();
        });
        root.addEventListener('mousedown', function (e) { if (e.target === root) close(); });
        document.addEventListener('keydown', function (e) {
            if (!root || !root.classList.contains('is-open')) return;
            if (e.key === 'Escape' || e.key === 'Enter') {
                if (e.key === 'Enter' && e.target && /^(A|SELECT|INPUT)$/.test(e.target.tagName)) return;
                e.preventDefault(); e.stopPropagation(); close();
            }
        }, true);
    }

    // ---------- Download button ----------
    var release = null, chosen = null;

    function setUpDownload() {
        var btn = root.querySelector('#cw-dl'), select = root.querySelector('#cw-os-select');
        CairoDownload.detect().then(function (id) {
            if (!chosen) choose(id);
        });
        CairoDownload.latest().then(function (data) {
            release = data;
            root.dataset.tried = '1';
            refresh();
        });
        select.addEventListener('change', function () { choose(select.value); });
        btn.addEventListener('click', function () {
            if (window.CairoAnalytics) CairoAnalytics.event('download-agent', chosen || 'unknown');
            var pl = CairoDownload.byId(chosen);
            var hint = root.querySelector('#cw-hint');
            if (release && release.files[chosen] && pl) {
                hint.innerHTML = '<i class="fas fa-check-circle" aria-hidden="true"></i> Downloading… ' + pl.hint +
                    ' Then open Cairo Code Agent and come back to this page.';
                hint.hidden = false;
            }
        });
    }

    function choose(id) {
        chosen = id;
        root.querySelector('#cw-os-select').value = id;
        root.querySelector('#cw-hint').hidden = true;
        refresh();
    }

    function refresh() {
        if (!root || !chosen) return;
        var pl = CairoDownload.byId(chosen);
        var btn = root.querySelector('#cw-dl'), ver = root.querySelector('#cw-ver');
        root.querySelector('#cw-os').textContent = pl ? pl.short : 'your computer';
        var file = release && release.files[chosen];
        if (file) {
            // A direct link to the installer: the browser downloads it and stays on this page.
            btn.href = file.url;
            btn.removeAttribute('target');
            btn.setAttribute('download', file.name);
            ver.textContent = 'Version ' + release.version + (file.size ? ' · ' + CairoDownload.size(file.size) : '') + ' · free';
        } else {
            // GitHub not reachable, or no file for this computer yet: open the releases page.
            btn.href = (release && release.page) || CairoDownload.PAGE;
            btn.setAttribute('target', '_blank');
            btn.removeAttribute('download');
            ver.textContent = release ? 'No file for this computer yet: the button opens the downloads page.'
                                      : (release === null && root.dataset.tried ? 'Opens the downloads page.' : 'Finding the newest version…');
        }
    }

    /** Opens the card with the download ready (used by Help and the "agent isn't running" message). */
    function openDownload() {
        if (!root) build();
        if (!root.classList.contains('is-open')) open();
        setTimeout(function () { var b = root.querySelector('#cw-dl'); if (b) b.focus(); }, 80);
    }

    function open() {
        if (!root) build();
        lastFocus = document.activeElement;
        root.classList.add('is-open');
        setTimeout(function () { var ok = root.querySelector('#cw-ok'); if (ok) ok.focus(); }, 50);
        // If the learner starts the agent now, notice it and say so.
        if (seenAgentBefore()) {
            timer = setInterval(function () {
                CairoAgent.find(true).then(function (agent) { if (agent) connected(); });
            }, 3000);
        }
    }

    function close() {
        if (!root) return;
        clearInterval(timer);
        if (root.querySelector('#cw-hide').checked) set(HIDE_KEY, '1');
        root.classList.remove('is-open', 'is-connected');
        if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { }
    }

    function connected() {
        clearInterval(timer);
        root.classList.add('is-connected');
        root.querySelector('.cw-icon i').className = 'fas fa-check';
        root.querySelector('#cw-title').textContent = 'Cairo Code Agent is running';
        root.querySelector('#cw-text').textContent = 'You are ready to upload programs to your board.';
        if (Code.autoDetect) Code.autoDetect.init();      // start board detection now
        setTimeout(close, 1800);
    }

    function openHelpAtAgent() {
        if (typeof toggleDisplayHelpModal !== 'function') return;
        if (typeof HelpModalDisplay_ === 'undefined' || !HelpModalDisplay_) toggleDisplayHelpModal();
        setTimeout(function () {
            var target = document.getElementById('ch-agent');
            if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }, 60);
    }

    function start() {
        if (CairoAgent.isApp() || CairoAgent.isAgentPage()) return;
        if (get(HIDE_KEY) === '1') return;
        if (!seenAgentBefore()) return void setTimeout(open, 700);   // first visit: don't probe yet
        CairoAgent.find().then(function (agent) { if (!agent) open(); });
    }

    // The Download link in Help opens this card's download button instead of GitHub.
    document.addEventListener('click', function (e) {
        var a = e.target && e.target.closest && e.target.closest('#ch-download');
        if (!a) return;
        e.preventDefault();
        if (typeof HelpModalDisplay_ !== 'undefined' && HelpModalDisplay_ && typeof toggleDisplayHelpModal === 'function') toggleDisplayHelpModal();
        openDownload();
    });

    // Wait for the loading screen to fade out first (see index.html).
    window.addEventListener('load', function () {
        var after = (window.CairoLoader && CairoLoader.done) || Promise.resolve();
        after.then(function () { setTimeout(start, 400); });
    });

    return { open: open, close: close, openDownload: openDownload };
})();
