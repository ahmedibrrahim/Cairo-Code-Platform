/**
 * Cairo Serial Monitor and Plotter
 * Make Some Stuff (makesomestuff.org)
 *
 * The serial monitor runs through Cairo Code Agent. Its tools sit in the dark
 * bar under the code panel:
 *   Text / Plotter   how to show what the board prints
 *   Speed            the baud rate (must match Serial.begin() in the program)
 *   Clear / Save     clear the output, or save it (text, or CSV from the plotter)
 *
 * The plotter understands the same format as the Arduino IDE's plotter:
 *   Serial.println("temp:23.5,light:512");   labelled values
 *   Serial.println("23.5 512");             plain numbers (spaces, commas or tabs)
 * It has four views: Line (values over time), Bars (latest values),
 * Gauges (dials with min and max) and X-Y (one value against another).
 *
 * Drawing happens only when new data arrives (at most 20 times a second) and
 * only while the plotter is showing, so it stays light on the computer.
 */
var CairoSerial = (function() {
    'use strict';

    var BAUDS = [300, 1200, 2400, 4800, 9600, 19200, 38400, 57600, 74880, 115200, 230400, 460800, 921600];
    var DEFAULT_BAUD = 115200;
    var MAX_ROWS = 5000;                 // readings kept for the plotter and CSV
    var MAX_TEXT_NODES = 3000;           // text chunks kept in the output panel
    var COLORS = ['#2DD4BF', '#FF8A5B', '#60A5FA', '#FACC15', '#F472B6', '#A3E635', '#A78BFA', '#22D3EE'];

    var state = {
        running: false,
        port: null,
        baud: DEFAULT_BAUD,
        view: 'text',                    // 'text' | 'plot'
        chart: 'line',                   // 'line' | 'bars' | 'gauges' | 'xy'
        windowSize: 300,
        paused: false,
        socketReady: false
    };

    // Plot data: one row per reading (time + one value per series)
    var series = [];                     // [{ name, color, visible, min, max, sum, count, last }]
    var seriesIndex = {};                // name -> index
    var rows = [];                       // [{ t, v: [numbers or NaN] }]
    var partialLine = '';
    var startTime = null;
    var hoverX = null;

    // Text output batching
    var pendingText = '';
    var textScheduled = false;

    // Drawing
    var dirty = false, drawScheduled = false, lastDraw = 0;

    function $(id) { return document.getElementById(id); }
    function store(key, value) { try { localStorage.setItem(key, String(value)); } catch (e) { } }
    function stored(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }

    /* ================================================================ */
    /* Monitor                                                           */
    /* ================================================================ */

    function setButton(on) {
        state.running = on;
        var button = $('serialConnectButton');
        if (button) {
            button.classList.toggle('monitoring', on);
            button.setAttribute('aria-pressed', on ? 'true' : 'false');   // (its title is also its visible label)
        }
        setStateLabel(on ? 'on' : 'off');
    }

    /** The small "Monitor on / off" label in the bar. */
    function setStateLabel(mode) {
        var label = $('serialState');
        if (!label) return;
        label.classList.toggle('is-on', mode === 'on');
        label.classList.toggle('is-waiting', mode === 'waiting');
        label.querySelector('span').textContent = mode === 'on' ? 'Monitor on' : mode === 'waiting' ? 'Waiting for board' : 'Monitor off';
        label.title = mode === 'on' ? 'The serial monitor is reading ' + (state.port || 'the board') + ' at ' + state.baud + ' baud'
            : mode === 'waiting' ? 'Waiting for the board to come back after the upload' : 'The serial monitor is off. Press Serial Monitor to start it.';
    }

    function selectedPort() {
        var port = $('serialMenu') && $('serialMenu').value;
        return port && port !== 'none' ? port : null;
    }

    function toggle() {
        if (state.running) return stop();
        var port = selectedPort();
        if (port) return start(port);
        // No port chosen yet: look for the board first.
        Code.refreshPorts().then(function() {
            var found = selectedPort();
            if (found) start(found);
            else showCairoToast('error', 'No port selected', "Plug in your board, then choose its port with 'List COM Port'.");
        });
    }

    function attach(socket) {
        if (state.socketReady) return;
        state.socketReady = true;
        socket.on('serial-data', onData);
        socket.on('monitor-state', function(s) {
            if (s.running && s.waiting) {
                if (!state.waitingShown) appendText('\n--- Waiting for the board to come back ---\n');
                state.waitingShown = true;
                setButton(true);
                setStateLabel('waiting');
            }
            else if (s.running) setButton(true);
            else if (s.reason === 'error' && state.running) {
                appendText('\n--- Monitor closed: is the board still connected? ---\n');
                setButton(false);
            }
        });
        socket.on('disconnect', function() {
            if (state.running) appendText('\n--- Lost the connection to Cairo Code Agent ---\n');
            setButton(false);
        });
    }

    function start(port) {
        CairoAgent.socket().then(function(socket) {
            if (!socket) { Code.showAgentMissing(); return; }
            attach(socket);
            clearAll();
            state.port = port;
            appendText('--- Monitor started on ' + port + ' at ' + state.baud + ' baud ---\n');
            window.CairoAnalytics && CairoAnalytics.event('serial-monitor');
            socket.emit('start-monitor', { port: port, baud: state.baud });
            setButton(true);
        });
    }

    function stop() {
        CairoAgent.socket().then(function(socket) { if (socket) socket.emit('stop-monitor'); });
        appendText('\n--- Monitor stopped ---\n');
        setButton(false);
    }

    function setBaud(baud) {
        baud = parseInt(baud, 10);
        if (BAUDS.indexOf(baud) === -1) return;
        state.baud = baud;
        store('cairoSerialBaud', baud);
        if (state.running && state.port) {
            CairoAgent.socket().then(function(socket) {
                if (!socket) return;
                appendText('\n--- Speed changed to ' + baud + ' baud ---\n');
                socket.emit('start-monitor', { port: state.port, baud: baud });
            });
        }
    }

    /* ================================================================ */
    /* Incoming data                                                     */
    /* ================================================================ */

    function onData(chunk) {
        if (state.waitingShown) setStateLabel('on');
        state.waitingShown = false;
        // A new program was just uploaded: start the graphs fresh, so values the
        // old program printed don't stay on screen.
        if (chunk.indexOf('--- Monitor paused for upload ---') !== -1) resetPlot();
        appendText(chunk);
        // Split into lines for the plotter.
        var text = partialLine + chunk;
        var lines = text.split(/\r?\n/);
        partialLine = lines.pop();
        if (partialLine.length > 2000) partialLine = '';      // no line ending: don't grow forever
        for (var i = 0; i < lines.length; i++) addReading(lines[i]);
    }

    var NUMBER = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:[eE][-+]?\\d+)?';
    var LABELLED = new RegExp('([A-Za-z_][^:=,;\\t]{0,30}?)\\s*[:=]\\s*(' + NUMBER + ')', 'g');
    var PLAIN = new RegExp('^' + NUMBER + '$');

    // Start-up messages the ESP32 prints by itself after a reset or upload
    // (for example "rst:0x15 (USB_UART_CHIP_RESET),boot:0x8" or "mode:DIO, clock div:1").
    // They aren't the learner's values, so the plotter ignores them.
    var BOOT_LINE = /^(ESP-ROM:|Build:|rst:|boot:|SPIWP:|mode:|load:|entry 0x|ets |configsip:|clk_drv:|Saved PC:|E \(\d+\)|W \(\d+\)|I \(\d+\))/;

    /** Reads the numbers in one line. Returns [{ name, value }] (empty if none). */
    function parseLine(line) {
        line = line.trim();
        if (!line || line.indexOf('---') === 0 || line.indexOf('[monitor]') === 0 || BOOT_LINE.test(line)) return [];
        var out = [], m;
        LABELLED.lastIndex = 0;
        while ((m = LABELLED.exec(line))) {
            // "0x15" is a hex code, not a reading: skip it.
            if (/^[xX]/.test(line.slice(m.index + m[0].length))) continue;
            out.push({ name: m[1].trim(), value: parseFloat(m[2]) });
        }
        if (out.length) return out;
        var parts = line.split(/[\s,;]+/).filter(Boolean);
        if (!parts.length || !parts.every(function(p) { return PLAIN.test(p); })) return [];
        return parts.map(function(p, i) { return { name: 'Value ' + (i + 1), value: parseFloat(p) }; });
    }

    function addReading(line) {
        var values = parseLine(line);
        if (!values.length) return;
        var now = performance.now();
        if (startTime === null) startTime = now;
        var row = { t: (now - startTime) / 1000, v: [] };
        values.forEach(function(item) {
            if (!isFinite(item.value)) return;
            var i = seriesIndex[item.name];
            if (i === undefined) {
                if (series.length >= 12) return;                 // enough lines to read
                i = seriesIndex[item.name] = series.length;
                series.push({ name: item.name, color: COLORS[i % COLORS.length], visible: true, min: Infinity, max: -Infinity, sum: 0, count: 0, last: NaN });
                buildLegend();
            }
            var s = series[i];
            row.v[i] = item.value;
            s.last = item.value;
            s.lastT = row.t;
            if (item.value < s.min) s.min = item.value;
            if (item.value > s.max) s.max = item.value;
            s.sum += item.value; s.count++;
        });
        rows.push(row);
        if (rows.length > MAX_ROWS + 500) rows.splice(0, rows.length - MAX_ROWS);
        requestDraw();
    }

    /* ================================================================ */
    /* Text view                                                         */
    /* ================================================================ */

    function appendText(text) {
        pendingText += text;
        if (!textScheduled) { textScheduled = true; requestAnimationFrame(flushText); }
    }

    function flushText() {
        textScheduled = false;
        var el = $('content_serial');
        if (!el || !pendingText) return;
        var atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
        el.appendChild(document.createTextNode(pendingText));
        pendingText = '';
        while (el.childNodes.length > MAX_TEXT_NODES) el.removeChild(el.firstChild);
        if (atBottom) el.scrollTop = el.scrollHeight;          // follow new text unless the learner scrolled up
    }

    function clearAll() {
        pendingText = '';
        var el = $('content_serial');
        if (el) el.textContent = '';
        resetPlot();
    }

    /** Empties the plotter (the text output stays). */
    function resetPlot() {
        partialLine = '';
        series = []; seriesIndex = {}; rows = []; startTime = null; hoverX = null;
        buildLegend();
        requestDraw();
    }

    function stamp() {
        var d = new Date(), p = function(n) { return ('0' + n).slice(-2); };
        return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes());
    }

    function download(name, blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = name;
        document.body.appendChild(a);
        a.click();
        setTimeout(function() { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }

    /** Save button: asks whether to save a text file or a spreadsheet. */
    function openSaveMenu() {
        var menu = $('serialSaveMenu'), button = $('serialSave');
        if (!menu.hidden) return closeSaveMenu();
        var text = ($('content_serial') || {}).textContent || '';
        var txt = menu.querySelector('[data-format=txt]'), csv = menu.querySelector('[data-format=csv]');
        txt.disabled = !text.trim();
        csv.disabled = !rows.length;
        txt.querySelector('span').textContent = txt.disabled ? 'Nothing printed yet' : 'Everything the board printed';
        csv.querySelector('span').textContent = csv.disabled ? 'No numbers yet (print values like temp:23.5)' : rows.length + ' readings, one column per value';
        menu.hidden = false;
        // Open above the button, kept inside the window.
        var r = button.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
        menu.style.left = Math.max(8, Math.min(r.right - mw, window.innerWidth - mw - 8)) + 'px';
        menu.style.top = Math.max(8, r.top - mh - 6) + 'px';
        var first = menu.querySelector('button:not(:disabled)');
        if (first) first.focus();
        setTimeout(function() { document.addEventListener('mousedown', outsideClick); document.addEventListener('keydown', escapeKey); }, 0);
    }

    function closeSaveMenu() {
        $('serialSaveMenu').hidden = true;
        document.removeEventListener('mousedown', outsideClick);
        document.removeEventListener('keydown', escapeKey);
    }

    function outsideClick(e) { if (!$('serialSaveMenu').contains(e.target) && e.target.closest('#serialSave') === null) closeSaveMenu(); }
    function escapeKey(e) { if (e.key === 'Escape') { closeSaveMenu(); $('serialSave').focus(); } }

    function save(format) {
        closeSaveMenu();
        if (format === 'csv') {
            if (!rows.length) return showCairoToast('error', 'Nothing to save yet', 'The plotter has no readings yet.');
            var csvName = function(n) { return /[",\n]/.test(n) ? '"' + n.replace(/"/g, '""') + '"' : n; };
            var lines = ['time_s,' + series.map(function(s) { return csvName(s.name); }).join(',')];
            rows.forEach(function(r) {
                lines.push(r.t.toFixed(3) + ',' + series.map(function(s, i) { return r.v[i] === undefined ? '' : r.v[i]; }).join(','));
            });
            download('cairo-plotter-' + stamp() + '.csv', new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }));
        } else {
            var text = ($('content_serial') || {}).textContent || '';
            if (!text.trim()) return showCairoToast('error', 'Nothing to save yet', 'The output panel is empty.');
            download('cairo-serial-' + stamp() + '.txt', new Blob([text], { type: 'text/plain' }));
        }
    }

    function saveImage() {
        var canvas = $('spCanvas');
        if (!canvas || !rows.length) return;
        draw(true);
        canvas.toBlob(function(blob) { if (blob) download('cairo-plot-' + stamp() + '.png', blob); });
    }

    /* ================================================================ */
    /* Plotter                                                           */
    /* ================================================================ */

    function setView(view) {
        state.view = view;
        store('cairoSerialView', view);
        document.querySelectorAll('#serialTools [data-view]').forEach(function(b) { b.classList.toggle('on', b.dataset.view === view); });
        var plot = $('serialPlot');
        if (!plot) return;
        plot.hidden = view !== 'plot';
        if (view === 'plot') { Code.ensureOutputVisible && Code.ensureOutputVisible(); place(); requestDraw(); }
    }

    function setChart(chart) {
        state.chart = chart;
        store('cairoSerialChart', chart);
        document.querySelectorAll('#serialPlot [data-chart]').forEach(function(b) { b.classList.toggle('on', b.dataset.chart === chart); });
        $('spWindowWrap').style.display = (chart === 'line' || chart === 'xy') ? '' : 'none';
        requestDraw();
    }

    /** Keeps the plotter exactly over the output panel (which the learner can resize). */
    function place() {
        var out = $('content_serial'), plot = $('serialPlot');
        if (!out || !plot || plot.hidden) return;
        plot.style.top = out.offsetTop + 'px';
        plot.style.height = out.offsetHeight + 'px';
        requestDraw();
    }

    function buildLegend() {
        var legend = $('spLegend');
        if (!legend) return;
        legend.textContent = '';
        series.forEach(function(s, i) {
            var chip = document.createElement('button');
            chip.type = 'button';
            chip.className = 'sp-chip' + (s.visible ? '' : ' off');
            chip.title = 'Show or hide ' + s.name;
            chip.innerHTML = '<i></i><span class="n"></span><span class="v"></span>';
            chip.querySelector('i').style.background = s.color;
            chip.querySelector('.n').textContent = s.name;
            chip.onclick = function() { s.visible = !s.visible; chip.classList.toggle('off', !s.visible); requestDraw(); };
            legend.appendChild(chip);
        });
    }

    function updateLegendValues() {
        var chips = document.querySelectorAll('#spLegend .sp-chip');
        var newest = rows.length ? rows[rows.length - 1].t : 0;
        series.forEach(function(s, i) {
            if (!chips[i]) return;
            chips[i].querySelector('.v').textContent = fmt(s.last);
            // A value that stopped arriving while others continue is shown faded.
            var stale = newest - (s.lastT || 0) > 5;
            chips[i].classList.toggle('stale', stale);
            chips[i].title = stale ? s.name + ': no new values for a while (click to hide)' : 'Show or hide ' + s.name;
        });
    }

    function requestDraw() {
        dirty = true;
        if (drawScheduled || state.view !== 'plot' || state.paused) return;
        drawScheduled = true;
        var wait = Math.max(0, 50 - (performance.now() - lastDraw));   // at most 20 drawings a second
        setTimeout(function() { requestAnimationFrame(function() { drawScheduled = false; if (dirty) draw(); }); }, wait);
    }

    function fmt(v) {
        if (!isFinite(v)) return '–';
        var a = Math.abs(v);
        if (a >= 10000) return v.toFixed(0);
        if (a >= 100) return v.toFixed(1);
        if (a >= 1) return v.toFixed(2);
        return v.toPrecision(3);
    }

    /** "Nice" axis steps: 1, 2, 5 x 10^n */
    function ticks(min, max, count) {
        if (!isFinite(min) || !isFinite(max)) { min = 0; max = 1; }
        if (min === max) { var pad = Math.abs(min) * 0.1 || 1; min -= pad; max += pad; }
        var raw = (max - min) / count, mag = Math.pow(10, Math.floor(Math.log10(raw)));
        var step = [1, 2, 2.5, 5, 10].map(function(m) { return m * mag; }).filter(function(s) { return s >= raw; })[0] || 10 * mag;
        var lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step, list = [];
        for (var v = lo; v <= hi + step / 2; v += step) list.push(Math.round(v / step) * step);
        return { min: lo, max: hi, list: list, step: step };
    }

    /** Axis label with just enough decimals for the step (0.5 -> "0.5", 100 -> "100"). */
    function tickText(v, step) {
        var decimals = Math.max(0, Math.min(4, -Math.floor(Math.log10(step) + 1e-9)));
        return Number(v).toFixed(decimals);
    }

    function draw(forImage) {
        dirty = false;
        lastDraw = performance.now();
        var canvas = $('spCanvas');
        if (!canvas) return;
        var box = canvas.parentNode.getBoundingClientRect();
        var dpr = window.devicePixelRatio || 1;
        var W = Math.max(50, Math.floor(box.width)), H = Math.max(50, Math.floor(box.height));
        if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
            canvas.width = W * dpr; canvas.height = H * dpr;
            canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
        }
        var ctx = canvas.getContext('2d');
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = '#041C1F';
        ctx.fillRect(0, 0, W, H);
        updateLegendValues();

        $('spEmpty').hidden = rows.length > 0;
        if (!rows.length) return;
        ctx.font = '11px "JetBrains Mono Variable", ui-monospace, Menlo, monospace';

        if (state.chart === 'bars') drawBars(ctx, W, H);
        else if (state.chart === 'gauges') drawGauges(ctx, W, H);
        else if (state.chart === 'xy') drawXY(ctx, W, H);
        else drawLine(ctx, W, H, forImage);
    }

    var GRID = 'rgba(159, 227, 220, 0.10)', AXIS = 'rgba(221, 244, 241, 0.55)', TEXT = '#DDF4F1';

    function visibleSeries() { return series.map(function(s, i) { return { s: s, i: i }; }).filter(function(x) { return x.s.visible; }); }

    function drawLine(ctx, W, H, forImage) {
        var data = rows.slice(-state.windowSize), vis = visibleSeries();
        var L = 54, R = 14, T = 12, B = 24, pw = W - L - R, ph = H - T - B;
        if (pw < 40 || ph < 30) return;
        var min = Infinity, max = -Infinity;
        data.forEach(function(r) { vis.forEach(function(x) { var v = r.v[x.i]; if (v !== undefined) { if (v < min) min = v; if (v > max) max = v; } }); });
        var y = ticks(min, max, Math.max(2, Math.floor(ph / 40)));
        var t0 = data[0].t, t1 = data[data.length - 1].t, span = Math.max(t1 - t0, 0.001);
        var X = function(t) { return L + (t - t0) / span * pw; };
        var Y = function(v) { return T + ph - (v - y.min) / (y.max - y.min) * ph; };

        // grid and labels
        ctx.strokeStyle = GRID; ctx.lineWidth = 1; ctx.fillStyle = AXIS; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        y.list.forEach(function(v) { var yy = Math.round(Y(v)) + 0.5; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(W - R, yy); ctx.stroke(); ctx.fillText(tickText(v, y.step), L - 8, yy); });
        var xt = ticks(0, span, Math.max(2, Math.floor(pw / 90)));
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        xt.list.forEach(function(d) {
            if (d > span + 1e-9) return;
            var xx = Math.round(X(t1 - d)) + 0.5;
            if (xx < L - 1) return;
            ctx.beginPath(); ctx.moveTo(xx, T); ctx.lineTo(xx, T + ph); ctx.stroke();
            ctx.fillText(d === 0 ? 'now' : '-' + tickText(d, xt.step) + 's', xx, T + ph + 6);
        });

        // lines
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        vis.forEach(function(x) {
            ctx.strokeStyle = x.s.color; ctx.lineWidth = 2; ctx.beginPath();
            var started = false, last = null;
            data.forEach(function(r) {
                var v = r.v[x.i];
                if (v === undefined) return;
                var px = X(r.t), py = Y(v);
                if (!started) { ctx.moveTo(px, py); started = true; } else ctx.lineTo(px, py);
                last = [px, py];
            });
            ctx.stroke();
            if (last) { ctx.fillStyle = x.s.color; ctx.beginPath(); ctx.arc(last[0], last[1], 3, 0, Math.PI * 2); ctx.fill(); }
        });

        // hover: values at the pointer
        var tip = $('spTip');
        if (hoverX === null || forImage || hoverX < L || hoverX > W - R) { tip.hidden = true; return; }
        var t = t0 + (hoverX - L) / pw * span, best = data[0];
        data.forEach(function(r) { if (Math.abs(r.t - t) < Math.abs(best.t - t)) best = r; });
        var hx = Math.round(X(best.t)) + 0.5;
        ctx.strokeStyle = 'rgba(221, 244, 241, 0.35)'; ctx.setLineDash([3, 3]);
        ctx.beginPath(); ctx.moveTo(hx, T); ctx.lineTo(hx, T + ph); ctx.stroke(); ctx.setLineDash([]);
        tip.textContent = '';
        var head = document.createElement('div'); head.className = 't'; head.textContent = (t1 - best.t === 0 ? 'now' : '-' + fmt(t1 - best.t) + ' s'); tip.appendChild(head);
        vis.forEach(function(x) {
            var v = best.v[x.i];
            if (v === undefined) return;
            ctx.fillStyle = x.s.color; ctx.beginPath(); ctx.arc(hx, Y(v), 3.5, 0, Math.PI * 2); ctx.fill();
            var line = document.createElement('div');
            line.innerHTML = '<i></i><span></span>';
            line.querySelector('i').style.background = x.s.color;
            line.querySelector('span').textContent = x.s.name + ': ' + fmt(v);
            tip.appendChild(line);
        });
        tip.hidden = false;
        tip.style.left = Math.min(hx + 12, W - tip.offsetWidth - 6) + 'px';
        tip.style.top = (T + 6) + 'px';
    }

    function drawBars(ctx, W, H) {
        var vis = visibleSeries();
        if (!vis.length) return;
        var padX = 16, nameW = Math.min(150, W * 0.28), valueW = 104;
        var rowH = Math.min(46, (H - 20) / vis.length), top = (H - rowH * vis.length) / 2;
        var trackX = padX + nameW, trackW = Math.max(20, W - trackX - valueW - padX);
        ctx.textBaseline = 'middle';
        vis.forEach(function(x, k) {
            var s = x.s, cy = top + rowH * k + rowH / 2, barH = Math.max(6, Math.min(18, rowH * 0.42));
            var lo = Math.min(0, s.min), hi = Math.max(0, s.max); if (hi === lo) hi = lo + 1;
            var P = function(v) { return trackX + (v - lo) / (hi - lo) * trackW; };
            ctx.fillStyle = TEXT; ctx.textAlign = 'left';
            ctx.fillText(s.name.length > 18 ? s.name.slice(0, 17) + '…' : s.name, padX, cy);
            ctx.fillStyle = 'rgba(159, 227, 220, 0.10)'; roundRect(ctx, trackX, cy - barH / 2, trackW, barH, barH / 2); ctx.fill();
            var a = P(0), b = P(isFinite(s.last) ? s.last : 0);
            ctx.fillStyle = s.color; roundRect(ctx, Math.min(a, b), cy - barH / 2, Math.max(2, Math.abs(b - a)), barH, barH / 2); ctx.fill();
            // min / max marks
            ctx.fillStyle = AXIS;
            [s.min, s.max].forEach(function(v) { var px = P(v); ctx.fillRect(px - 0.5, cy - barH / 2 - 4, 1, barH + 8); });
            ctx.textAlign = 'right'; ctx.fillStyle = TEXT;
            ctx.font = '600 13px "JetBrains Mono Variable", ui-monospace, monospace';
            ctx.fillText(fmt(s.last), W - padX, cy - 6);
            ctx.font = '10.5px "JetBrains Mono Variable", ui-monospace, monospace'; ctx.fillStyle = AXIS;
            ctx.fillText(fmt(s.min) + ' … ' + fmt(s.max), W - padX, cy + 9);
            ctx.font = '11px "JetBrains Mono Variable", ui-monospace, Menlo, monospace';
        });
    }

    function drawGauges(ctx, W, H) {
        var vis = visibleSeries();
        if (!vis.length) return;
        var n = vis.length, cols = Math.min(n, Math.max(1, Math.floor(W / 190))), rowsN = Math.ceil(n / cols);
        var cw = W / cols, ch = H / rowsN;
        vis.forEach(function(x, k) {
            var s = x.s, cx = cw * (k % cols) + cw / 2, cy = ch * Math.floor(k / cols);
            var r = Math.max(18, Math.min(cw * 0.36, ch * 0.42)), gy = cy + ch * 0.18 + r;
            var lo = s.min, hi = s.max; if (hi === lo) { lo -= 1; hi += 1; }
            var f = Math.max(0, Math.min(1, (s.last - lo) / (hi - lo)));
            ctx.lineCap = 'round';
            ctx.lineWidth = Math.max(6, r * 0.18);
            ctx.strokeStyle = 'rgba(159, 227, 220, 0.12)';
            ctx.beginPath(); ctx.arc(cx, gy, r, Math.PI, 2 * Math.PI); ctx.stroke();
            ctx.strokeStyle = s.color;
            ctx.beginPath(); ctx.arc(cx, gy, r, Math.PI, Math.PI + Math.PI * Math.max(0.005, f)); ctx.stroke();
            ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
            ctx.fillStyle = TEXT; ctx.font = '700 ' + Math.round(Math.max(13, r * 0.42)) + 'px "JetBrains Mono Variable", ui-monospace, monospace';
            ctx.fillText(fmt(s.last), cx, gy - r * 0.12);
            ctx.font = '11px "JetBrains Mono Variable", ui-monospace, monospace'; ctx.fillStyle = AXIS;
            ctx.textAlign = 'left'; ctx.fillText(fmt(s.min), cx - r - 4, gy + 16);
            ctx.textAlign = 'right'; ctx.fillText(fmt(s.max), cx + r + 4, gy + 16);
            ctx.textAlign = 'center'; ctx.fillStyle = s.color; ctx.font = '600 12px "Inter Variable", system-ui, sans-serif';
            ctx.fillText(s.name.length > 22 ? s.name.slice(0, 21) + '…' : s.name, cx, gy + 18);
            ctx.font = '10.5px "JetBrains Mono Variable", ui-monospace, monospace'; ctx.fillStyle = AXIS;
            ctx.fillText('avg ' + fmt(s.sum / Math.max(1, s.count)), cx, gy + 33);
        });
        ctx.font = '11px "JetBrains Mono Variable", ui-monospace, Menlo, monospace';
    }

    function drawXY(ctx, W, H) {
        var vis = visibleSeries();
        if (vis.length < 2) {
            ctx.fillStyle = AXIS; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('X-Y needs two values per line, for example  x:12,y:34', W / 2, H / 2);
            return;
        }
        var xs = vis[0], ys = vis[1];
        var pts = rows.slice(-state.windowSize).filter(function(r) { return r.v[xs.i] !== undefined && r.v[ys.i] !== undefined; });
        if (!pts.length) return;
        var L = 54, R = 16, T = 12, B = 30, pw = W - L - R, ph = H - T - B;
        var xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
        pts.forEach(function(r) { var a = r.v[xs.i], b = r.v[ys.i]; if (a < xmin) xmin = a; if (a > xmax) xmax = a; if (b < ymin) ymin = b; if (b > ymax) ymax = b; });
        var xt = ticks(xmin, xmax, Math.max(2, Math.floor(pw / 90))), yt = ticks(ymin, ymax, Math.max(2, Math.floor(ph / 40)));
        var X = function(v) { return L + (v - xt.min) / (xt.max - xt.min) * pw; };
        var Y = function(v) { return T + ph - (v - yt.min) / (yt.max - yt.min) * ph; };
        ctx.strokeStyle = GRID; ctx.fillStyle = AXIS; ctx.lineWidth = 1;
        ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
        yt.list.forEach(function(v) { var yy = Math.round(Y(v)) + 0.5; ctx.beginPath(); ctx.moveTo(L, yy); ctx.lineTo(W - R, yy); ctx.stroke(); ctx.fillText(tickText(v, yt.step), L - 8, yy); });
        ctx.textAlign = 'center'; ctx.textBaseline = 'top';
        xt.list.forEach(function(v) { var xx = Math.round(X(v)) + 0.5; ctx.beginPath(); ctx.moveTo(xx, T); ctx.lineTo(xx, T + ph); ctx.stroke(); ctx.fillText(tickText(v, xt.step), xx, T + ph + 5); });
        ctx.fillStyle = xs.s.color; ctx.textAlign = 'right'; ctx.fillText(xs.s.name + ' →', W - R, T + ph + 17);
        ctx.save(); ctx.translate(12, T + 4); ctx.rotate(Math.PI / 2); ctx.fillStyle = ys.s.color; ctx.textAlign = 'left'; ctx.fillText(ys.s.name + ' →', 0, 0); ctx.restore();
        pts.forEach(function(r, k) {
            var age = (k + 1) / pts.length;                       // newer points are brighter
            ctx.globalAlpha = 0.15 + 0.85 * age;
            ctx.fillStyle = ys.s.color;
            ctx.beginPath(); ctx.arc(X(r.v[xs.i]), Y(r.v[ys.i]), k === pts.length - 1 ? 5 : 2.5, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
    }

    function roundRect(ctx, x, y, w, h, r) {
        r = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }

    /* ================================================================ */
    /* Set up                                                            */
    /* ================================================================ */

    function init() {
        var tools = $('serialTools');
        if (!tools) return;
        // The bar under the code panel can be dragged to resize; clicks on these tools must not start a drag.
        ['mousedown', 'touchstart'].forEach(function(ev) { tools.addEventListener(ev, function(e) { e.stopPropagation(); }); });

        var baudSelect = $('serialBaud');
        var savedBaud = parseInt(stored('cairoSerialBaud'), 10);
        state.baud = BAUDS.indexOf(savedBaud) !== -1 ? savedBaud : DEFAULT_BAUD;
        BAUDS.forEach(function(b) {
            var o = document.createElement('option');
            o.value = b; o.textContent = b + ' baud';
            if (b === state.baud) o.selected = true;
            baudSelect.appendChild(o);
        });
        baudSelect.onchange = function() { setBaud(this.value); };

        tools.querySelectorAll('[data-view]').forEach(function(b) {
            b.onclick = function() {
                if (b.dataset.view === 'plot' && state.view !== 'plot') window.CairoAnalytics && CairoAnalytics.event('serial-plotter');
                setView(b.dataset.view);
            };
        });
        $('serialClear').onclick = clearAll;
        $('serialSave').onclick = openSaveMenu;
        $('serialSaveMenu').querySelectorAll('[data-format]').forEach(function(b) { b.onclick = function() { save(b.dataset.format); }; });

        var plot = $('serialPlot');
        plot.querySelectorAll('[data-chart]').forEach(function(b) { b.onclick = function() { setChart(b.dataset.chart); }; });
        var win = $('spWindow');
        var savedWin = parseInt(stored('cairoSerialWindow'), 10);
        if ([100, 300, 1000].indexOf(savedWin) !== -1) state.windowSize = savedWin;
        win.value = String(state.windowSize);
        win.onchange = function() { state.windowSize = parseInt(this.value, 10); store('cairoSerialWindow', state.windowSize); requestDraw(); };
        $('spPause').onclick = function() {
            state.paused = !state.paused;
            this.classList.toggle('on', state.paused);
            this.title = state.paused ? 'Continue' : 'Pause the graph';
            this.querySelector('i').className = state.paused ? 'fas fa-play' : 'fas fa-pause';
            if (!state.paused) requestDraw();
        };
        $('spImage').onclick = saveImage;
        var canvas = $('spCanvas');
        canvas.addEventListener('mousemove', function(e) { hoverX = e.offsetX; if (state.chart === 'line') requestDraw(); });
        canvas.addEventListener('mouseleave', function() { hoverX = null; if (state.chart === 'line') requestDraw(); });

        if (window.ResizeObserver) new ResizeObserver(place).observe($('content_serial'));
        window.addEventListener('resize', place);

        var savedChart = stored('cairoSerialChart');
        setChart(['line', 'bars', 'gauges', 'xy'].indexOf(savedChart) !== -1 ? savedChart : 'line');
        setView(stored('cairoSerialView') === 'plot' ? 'plot' : 'text');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();

    return {
        toggle: toggle,
        start: start,
        stop: stop,
        clear: clearAll,
        isRunning: function() { return state.running; },
        _parseLine: parseLine          // for testing
    };
})();
