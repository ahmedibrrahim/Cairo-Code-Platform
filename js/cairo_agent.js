/**
 * Cairo Code Agent connection
 * Make Some Stuff (makesomestuff.org)
 *
 * The playground sends programs to the board through the Cairo Code Agent
 * desktop app (https://github.com/ahmedibrrahim/Cairo-Code-Agent).
 *
 *  - Inside the agent's own window (offline mode) the page comes from the
 *    agent itself, so the agent is "this same address".
 *  - On the website (online mode) the agent is found by asking each of its
 *    ports on this computer. Keep CairoAgent.PORTS the same as PORTS in the
 *    agent's src/config.js.
 *
 * Use:
 *   CairoAgent.find()   -> Promise of { url, info } or null
 *   CairoAgent.socket() -> Promise of a socket.io connection (or null)
 */
var CairoAgent = (function() {
    'use strict';

    var PORTS = [47320, 47321, 47322, 47323, 47324, 47325, 47326, 47327, 47328, 47329];
    var DOWNLOAD_URL = 'https://github.com/ahmedibrrahim/Cairo-Code-Agent/releases/latest';
    var STORE_KEY = 'cairoAgentPort';

    var found = null;        // { url, info }
    var finding = null;      // the search in progress
    var socketPromise = null;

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
                if (hit) { remember(order[i]); return (found = hit); }
            }
            return null;
        })().finally(function() { finding = null; });

        return finding;
    }

    /** Loads the socket.io client from the agent and connects (used by the serial monitor). */
    function socket() {
        if (socketPromise) return socketPromise;
        socketPromise = find().then(function(agent) {
            if (!agent) return null;
            return loadScript(agent.url + '/socket.io/socket.io.min.js').then(function() {
                if (typeof io === 'undefined') return null;
                return io(agent.url, { reconnectionAttempts: 5 });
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
        isAgentPage: isAgentPage,
        /** Does the agent found by find() have this feature (e.g. 'build-stream')? */
        supports: function(feature) {
            return !!(found && found.info && Array.isArray(found.info.features) && found.info.features.indexOf(feature) !== -1);
        },
        /** Full address of an agent API path, e.g. url('/api/upload'). Call after find(). */
        url: function(p) { return found ? found.url + p : null; }
    };
})();
