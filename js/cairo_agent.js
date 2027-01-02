/**
 * Cairo Code Agent connection
 * Make Some Stuff (makesomestuff.org)
 *
 * The playground sends programs to the board through the Cairo Code Agent
 * desktop app (https://github.com/ahmedibrrahim/Cairo-Code-Agent).
 *
 *  - Inside the agent's own window (offline mode) the page comes from the
 *    app (cairo-app://playground) and the agent is found on this computer.
 *  - On the website (online mode) the agent is found by asking each of its
 *    ports on this computer. Keep CairoAgent.PORTS the same as PORTS in the
 *    agent's src/config.js.
 *
 * Use:
 *   CairoAgent.find()   -> Promise of { url, info } or null
 *   CairoAgent.socket() -> Promise of a socket.io connection (or null)
 *   CairoAgent.diagnose() -> Promise of { title, message, steps, download }
 *                         (why the agent can't be reached, in plain words)
 */
var CairoAgent = (function() {
    'use strict';

    var PORTS = [47320, 47321, 47322, 47323, 47324, 47325, 47326, 47327, 47328, 47329];
    var DOWNLOAD_URL = 'https://github.com/ahmedibrrahim/Cairo-Code-Agent/releases';
    var STORE_KEY = 'cairoAgentPort';

    var found = null;        // { url, info }
    var finding = null;      // the search in progress
    var socketPromise = null;
    var foundListeners = [];  // called every time the agent is found (see onFound)

    /** Remembers that this browser has reached the agent (so board detection can start on the next visit). */
    function markSeen() { try { localStorage.setItem('cairoAgentSeen', '1'); } catch (e) { } }

    function remember(port) { try { localStorage.setItem(STORE_KEY, String(port)); } catch (e) { } }
    function remembered() { try { return parseInt(localStorage.getItem(STORE_KEY), 10) || null; } catch (e) { return null; } }

    /** Asks one address whether Cairo Code Agent is there. */
    function probe(url) {
        var controller = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        var timer = setTimeout(function() { if (controller) controller.abort(); }, 2000);
        return fetch(url + '/api/health', { cache: 'no-store', signal: controller ? controller.signal : undefined })
            .then(function(r) { return r.ok ? r.json() : null; })
            .then(function(info) { return (info && info.app === 'cairo-code-agent') ? { url: url, info: info } : null; })
            .catch(function() { return null; })
            .finally(function() { clearTimeout(timer); });
    }

    /** True inside the Cairo Code Agent app's own window. */
    function isApp() {
        return location.protocol === 'cairo-app:';
    }

    /** Asks the browser whether this site may reach apps on this computer. */
    async function localAccessState() {
        if (!navigator.permissions || !navigator.permissions.query) return null;
        var names = ['local-network-access', 'loopback-network', 'local-network'];
        for (var i = 0; i < names.length; i++) {
            try { return (await navigator.permissions.query({ name: names[i] })).state; } catch (e) { /* not this name */ }
        }
        return null;
    }

    /**
     * Explains why the agent can't be reached: a browser that blocks it, a
     * permission that was refused, or the app simply not running.
     */
    async function diagnose() {
        var ua = navigator.userAgent || '';
        if (isApp()) {
            return { title: "Cairo Code Agent isn't answering", message: 'Quit Cairo Code Agent from its menu and open it again.', steps: [], download: false };
        }
        var isSafari = /safari/i.test(ua) && !/chrome|chromium|crios|fxios|edg|opr|android/i.test(ua);
        if (isSafari) {
            return {
                title: "Safari can't reach Cairo Code Agent",
                message: 'Safari does not let websites talk to apps on your computer. Use one of these instead:',
                steps: ['Open this page in Google Chrome or Microsoft Edge.', 'Or use the playground inside the Cairo Code Agent app (menu: Open Offline Cairo Coding Playground).'],
                download: true
            };
        }
        var isBrave = false;
        try { isBrave = !!(navigator.brave && await navigator.brave.isBrave()); } catch (e) { /* not Brave */ }
        var state = await localAccessState();
        if (isBrave) {
            return {
                title: 'Brave is blocking Cairo Code Agent',
                message: 'Brave stops websites from talking to apps on your computer unless you allow it. Make sure Cairo Code Agent is running, then:',
                steps: ['Click the icon on the left of the address bar.', 'Open "Site settings".', 'Set "Localhost access" to "Allow".', 'Reload this page and try again.'],
                download: true
            };
        }
        if (state === 'denied') {
            return {
                title: 'Your browser is blocking Cairo Code Agent',
                message: 'Access to apps on this computer was turned off for this website. To turn it back on:',
                steps: ['Click the icon on the left of the address bar.', 'Open "Site settings".', 'Set "Local network access" (or "Apps on device") to "Allow".', 'Reload this page and try again.'],
                download: false
            };
        }
        return {
            title: "Cairo Code Agent isn't running",
            message: 'Start the Cairo Code Agent app on this computer, then try again. If your browser asks to let this site connect to apps or devices on your computer, choose "Allow".',
            steps: [],
            download: true
        };
    }

    /** True when this page is served by the agent itself (offline mode). */
    function isAgentPage() {
        return location.protocol === 'http:' &&
            (location.hostname === '127.0.0.1' || location.hostname === 'localhost') &&
            PORTS.indexOf(parseInt(location.port, 10)) !== -1;
    }

    /**
     * Finds the running agent. Remembers it; pass refresh=true to look again
     * (and to get fresh tool status).
     */
    function find(refresh) {
        if (found && !refresh) return Promise.resolve(found);
        if (finding) return finding;

        finding = (async function() {
            if (found) {                                   // same agent, fresh status
                var again = await probe(found.url);
                if (again) return (found = again);
                found = null;
            }
            if (isAgentPage()) {
                var self = await probe(location.origin);
                if (self) return (found = self);
            }
            var order = PORTS.slice();
            var last = remembered();
            if (last && order.indexOf(last) !== -1) order = [last].concat(order.filter(function(p) { return p !== last; }));
            for (var i = 0; i < order.length; i++) {      // one at a time: closed ports answer instantly
                var hit = await probe('http://127.0.0.1:' + order[i]);
                if (hit) { remember(order[i]); markSeen(); window.CairoAnalytics && CairoAnalytics.once('agent-found'); return (found = hit); }
            }
            return null;
        })().then(function(agent) {
            if (agent) foundListeners.forEach(function(fn) { try { fn(agent); } catch (e) { console.error(e); } });
            return agent;
        }).finally(function() { finding = null; });

        return finding;
    }

    /** Loads the socket.io client from the agent and connects (used by the serial monitor). */
    function socket() {
        if (socketPromise) return socketPromise;
        socketPromise = find().then(function(agent) {
            if (!agent) return null;
            return loadScript(agent.url + '/socket.io/socket.io.min.js').then(function() {
                if (typeof io === 'undefined') return null;
                return io(agent.url, { reconnectionAttempts: Infinity, reconnectionDelayMax: 10000 });   // keeps trying if the agent restarts
            });
        }).then(function(s) {
            if (!s) socketPromise = null;               // try again next time
            return s;
        }, function() {
            socketPromise = null;
            return null;
        });
        return socketPromise;
    }

    function loadScript(src) {
        return new Promise(function(resolve, reject) {
            if (typeof io !== 'undefined') return resolve();
            var tag = document.createElement('script');
            tag.src = src;
            tag.onload = function() { resolve(); };
            tag.onerror = function() { reject(new Error('Could not load ' + src)); };
            document.head.appendChild(tag);
        });
    }

    return {
        PORTS: PORTS,
        DOWNLOAD_URL: DOWNLOAD_URL,
        find: find,
        socket: socket,
        /** fn(agent) runs whenever any feature (Verify, ports, monitor...) reaches the agent. */
        onFound: function(fn) { foundListeners.push(fn); },
        diagnose: diagnose,
        isApp: isApp,
        isAgentPage: isAgentPage,
        /** Does the agent found by find() have this feature (e.g. 'build-stream')? */
        supports: function(feature) {
            return !!(found && found.info && Array.isArray(found.info.features) && found.info.features.indexOf(feature) !== -1);
        },
        /** Full address of an agent API path, e.g. url('/api/upload'). Call after find(). */
        url: function(p) { return found ? found.url + p : null; }
    };
})();
