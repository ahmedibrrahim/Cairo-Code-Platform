/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Helper functions for buttons visible in UI.
 * @author scanet@libreduc.cc (SebCanet)
 */

var fullScreen_ = false;

/**
 * Full screen, thanks to HTML5 API
 * @argument {type} _element 
 */
function fullScreen(_element) {
    var elementClicked = _element || document.documentElement;
    // HTML5
    if (document.fullscreenEnabled) {
        if (!document.fullscreenElement) {
            elementClicked.requestFullscreen();
            document.addEventListener('fullscreenchange', exitFullScreen, false);
        } else {
            exitFullScreen();
            document.exitFullscreen();
            document.removeEventListener('fullscreenchange', exitFullScreen, false);
        }
    } else
    // Chrome, Safari and Opera
    if (document.webkitFullscreenEnabled) {
        if (!document.webkitFullscreenElement) {
            elementClicked.webkitRequestFullscreen();
            document.addEventListener('webkitfullscreenchange', exitFullScreen, false);
        } else {
            exitFullScreen();
            document.webkitExitFullscreen();
            document.removeEventListener('webkitfullscreenchange', exitFullScreen, false);
        }
    } else
    // IE/Edge
    if (document.msFullscreenEnabled) {
        if (!document.msFullscreenElement) {
            elementClicked.msRequestFullscreen();
            document.addEventListener('MSFullscreenChange', exitFullScreen, false);
        } else {
            exitFullScreen();
            document.msExitFullscreen();
            document.removeEventListener('MSFullscreenChange', exitFullScreen, false);
        }
    }
};

function exitFullScreen() {
    if (fullScreen_ === false) {
        fullScreenButton.className = 'iconButtonsClicked';
        fullScreen_ = true;
    } else {
        fullScreenButton.className = 'iconButtons';
        fullScreen_ = false;
    }
};

/**
 * Copies all the code of the Code panel.
 */
Code.copyToClipboard = function() {
    var code = editor.getValue();
    var done = function() { Code.notify('ok', 'Code copied', 'Paste it anywhere you like.'); };
    var oldWay = function() {                       // when the browser refuses the clipboard API
        var area = document.createElement('textarea');
        area.value = code;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand('copy');
        area.remove();
        if (ok) done();
        else Code.notify('plug', 'The code was not copied', 'Select it in the Code panel and copy it with the keyboard.');
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done, oldWay);
    else oldWay();
};

/**
 * modal controllers
 */
Code.boardsListModalShow = function() {
    document.getElementById('overlayForModals').style.display = "block";
    document.getElementById('boardListModal').classList.add('show');
    for (var i = 0; i < document.getElementById("boardDescriptionSelector").length; i++)
        document.getElementById("boardDescriptionSelector").options[i].style.backgroundColor = 'white';
    var boardValue = document.getElementById("boardMenu").value;
    if (boardValue !== 'none') {
        document.getElementById("boardDescriptionSelector").selectedIndex = boardValue;
        document.getElementById("boardDescriptionSelector").value = boardValue;
        document.getElementById("boardDescriptionSelector").options[document.getElementById("boardDescriptionSelector").selectedIndex].style.backgroundColor = 'yellow';
    }
    window.addEventListener('click', Code.boardsListModalHide, 'once');
    Code.boardDescription();
};
Code.portsListModalShow = function() {
    document.getElementById('overlayForModals').style.display = "block";
    document.getElementById('portListModal').classList.add('show');

    // Call our new refresh function!
    Code.refreshPorts();

    var portValue = document.getElementById("serialMenu").value;
    if (portValue !== 'none') {
        document.getElementById("serialMenu").selectedIndex = portValue;
        document.getElementById("serialMenu").value = portValue;
    }
    window.addEventListener('click', Code.portsListModalHide, 'once');
};

Code.refreshPorts = function(options) {
    options = options || {};
    var serialMenu = document.getElementById("serialMenu");
    var previous = serialMenu.value;
    Code.setPortMenuMessage('Scanning...');

    return CairoAgent.find().then(function(agent) {
        if (!agent) {
            Code.setPortMenuMessage('Cairo Code Agent is not running');
            if (!options.quiet) Code.showAgentMissing();
            return [];
        }
        // /api/ports gives each port's USB chip and the board arduino-cli recognises.
        return fetch(CairoAgent.url('/api/ports'), { cache: 'no-store' })
            .then(function(response) {
                if (response.status === 503) throw new Error('installing');
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function(ports) {
                Code.autoDetect.start();                 // from now on, follow boards being plugged in
                if (!Code.fillPortMenu(ports, previous)) return [];
                // Keep the chosen port; otherwise pick the only port, or the one with a known board.
                var known = ports.filter(function(p) { return p.detected; });
                var pick = ports.some(function(p) { return p.address === previous; }) ? previous
                    : ports.length === 1 ? ports[0].address
                    : known.length === 1 ? known[0].address : null;
                if (pick) {
                    serialMenu.value = pick;
                    // In the "Choose a port" window the suggestion is only pre-selected:
                    // the learner can pick another port and confirm with OK.
                    if (!Code.portWindowOpen()) {
                        Code.setPort();
                        var chosen = ports.filter(function(p) { return p.address === pick; })[0];
                        if (chosen.detected) Code.suggestBoard(chosen, { auto: true });
                    }
                }
                return ports;
            });
    }).catch(function(err) {
        console.error("Port fetch error:", err);
        Code.setPortMenuMessage(err.message === 'installing' ? 'Cairo Code Agent is still installing its tools' : 'Could not scan the ports');
        return [];
    });
};

/** Fills the port list. Returns false when there are no ports. */
Code.fillPortMenu = function(ports, keep) {
    var serialMenu = document.getElementById("serialMenu");
    if (!ports.length) {
        Code.setPortMenuMessage('No devices found');
        Code.lastPorts = [];
        return false;
    }
    serialMenu.textContent = '';
    var placeholder = document.createElement("option");
    placeholder.value = 'none';
    placeholder.text = 'Choose a port…';
    serialMenu.appendChild(placeholder);
    ports.forEach(function(port) {
        port.detected = Code.detectBoard(port);
        var option = document.createElement("option");
        option.value = port.address;
        var what = port.detected ? port.detected.name : (port.chip || '');
        option.text = port.address + (what ? '  —  ' + what : '');
        serialMenu.appendChild(option);
    });
    serialMenu.value = (keep && ports.some(function(p) { return p.address === keep; })) ? keep : 'none';
    Code.lastPorts = ports;
    return true;
};

/** OK in the "Choose a port" window: use the port, and offer its board if we recognise it. */
Code.confirmPort = function() {
    Code.setPort();
    var chosen = (Code.lastPorts || []).filter(function(p) { return p.address === document.getElementById('serialMenu').value; })[0];
    if (chosen && chosen.detected) Code.suggestBoard(chosen);
};

/** Is the "Choose a port" window open? (Then automatic changes must not touch the learner's choice.) */
Code.portWindowOpen = function() {
    var w = document.getElementById('portListModal');
    return !!(w && w.classList.contains('show'));
};

/**
 * Automatic board detection.
 * Cairo Code Agent tells the playground whenever a board is plugged in or out.
 * When a board is plugged in, its port is selected, and for boards the
 * playground recognises (the Cairo Robot Kit, ESP32-S3, original Arduinos)
 * the board is selected too. No clicks needed.
 */
Code.autoDetect = (function() {
    var started = false, known = null, quietUntil = 0;

    function start() {
        if (started || !CairoAgent.supports('port-watch')) return;
        started = true;
        CairoAgent.socket().then(function(socket) {
            if (!socket) { started = false; return; }
            socket.on('ports', function(data) { handle((data && data.ports) || []); });
            socket.on('connect', function() { socket.emit('watch-ports'); });   // after the agent restarts
            socket.emit('watch-ports');
        });
    }

    var lastList = null, quietTimer = null;

    function handle(ports) {
        lastList = ports;
        // Uploads restart the board, so its port disappears and comes back. Meanwhile
        // only the list is updated; once things settle, the latest list is checked.
        if ((Code.jobRunning && Code.jobMode === 'upload') || Date.now() < quietUntil) {
            Code.fillPortMenu(ports, document.getElementById("serialMenu").value);
            clearTimeout(quietTimer);
            quietTimer = setTimeout(function() { if (lastList) handle(lastList); }, Math.max(1000, quietUntil - Date.now() + 200));
            return;
        }
        var serialMenu = document.getElementById("serialMenu");
        var current = serialMenu.value;
        var first = known === null;
        var before = known || {};
        known = {};
        ports.forEach(function(p) { known[p.address] = true; });

        var currentValid = current && current !== 'none';
        var windowOpen = Code.portWindowOpen();
        Code.fillPortMenu(ports, current);       // keeps the learner's choice if that port is still there

        if (currentValid && !known[current] && before[current]) {
            // Unplugged: clear the port. The board stays, because the blocks' pins belong to it.
            Code.notify('plug', 'Board unplugged', current + ' was disconnected. Plug it back in to continue.');
            if (CairoSerial.isRunning()) CairoSerial.stop();
            document.getElementById('serialMenu').value = 'none';
            if (!windowOpen) Code.setPort();
            current = 'none'; currentValid = false;
        }
        if (windowOpen) return;                   // the learner is choosing by hand
        var added = ports.filter(function(p) { return first || !before[p.address]; });
        if (!added.length) return;
        var stillThere = currentValid && known[current];
        var detected = added.filter(function(p) { return p.detected; });
        // A recognised board always wins; an unknown one only if nothing is selected (or the old port is gone).
        var pick = detected.length ? detected[0] : (!stillThere && added.length === 1 ? added[0] : null);
        if (!pick || (first && stillThere && pick.address === current)) return;
        if (first && stillThere) return;          // page just opened with a working selection: keep it

        serialMenu.value = pick.address;
        Code.setPort();
        if (pick.detected) {
            var switched = Code.suggestBoard(pick, { auto: true, quiet: true });
            window.CairoAnalytics && CairoAnalytics.event('board-connected', pick.detected.ids && pick.detected.ids[0]);
            Code.notify('ok', pick.detected.name + ' connected', (switched ? 'Board and port selected: ' : 'Port selected: ') + pick.address);
        } else {
            Code.notify('ok', 'Board connected on ' + pick.address, 'Port selected. Choose your board type with List Boards if needed.');
        }
    }

    function init() {
        // Whenever anything reaches the agent (Verify, Upload, List COM Port, the
        // monitor...), board detection starts too. Works the same online and offline.
        CairoAgent.onFound(function() { start(); });

        // Inside the app, or once this browser has reached the agent before, look
        // for it right away, and keep looking quietly if it isn't running yet.
        // (On a very first visit we wait for the learner's first action, so the
        // browser doesn't ask for permission before it's needed.)
        var seen = false;
        try { seen = localStorage.getItem('cairoAgentSeen') === '1'; } catch (e) { }
        if (!CairoAgent.isApp() && !seen) return;
        var look = function() {
            if (started) return;
            if (document.visibilityState === 'visible') CairoAgent.find();
            setTimeout(look, 15000);
        };
        look();
    }

    return {
        start: start,
        init: init,
        quiet: function(ms) { quietUntil = Date.now() + ms; }
    };
})();

/** A small, non-blocking notice in the corner (for things that happen by themselves). */
Code.notify = function(kind, title, text) {
    var box = document.getElementById('cairoNotice');
    if (!box) {
        box = document.createElement('div');
        box.id = 'cairoNotice';
        box.className = 'cairo-notice';
        box.setAttribute('role', 'status');
        box.setAttribute('aria-live', 'polite');
        box.innerHTML = '<i></i><div><b></b><span></span></div>';
        box.onclick = function() { box.classList.remove('show'); };
        document.body.appendChild(box);
    }
    box.querySelector('i').className = kind === 'plug' ? 'fas fa-plug' : 'fas fa-check-circle';
    box.classList.toggle('is-warn', kind === 'plug');
    box.querySelector('b').textContent = title;
    box.querySelector('span').textContent = text;
    box.classList.add('show');
    clearTimeout(Code.notify.timer);
    Code.notify.timer = setTimeout(function() { box.classList.remove('show'); }, 5000);
};

/**
 * Which playground board is plugged into this port?
 * Uses the board arduino-cli recognises, or the USB chip's ID.
 * Returns { ids: [board ids], name } or null when it can't tell.
 */
Code.detectBoard = function(port) {
    var boardIds = Object.keys(profile).filter(function(id) { return id !== 'none' && id !== 'default' && profile[id][0]; });
    var base = function(fqbn) { return String(fqbn || '').split(':').slice(0, 3).join(':'); };
    // 1. arduino-cli knows the board (for example an original Arduino Uno)
    for (var i = 0; i < (port.boards || []).length; i++) {
        var fqbn = base(port.boards[i].fqbn);
        var ids = boardIds.filter(function(id) { return base(profile[id][0].upload_arg) === fqbn; });
        if (ids.length) return { ids: ids, name: profile[ids[0]][0].description || port.boards[i].name };
    }
    // 2. Espressif's own USB (the Cairo Robot Kit and other ESP32-S3 boards)
    if (String(port.vid || '').toLowerCase() === '0x303a') {
        var s3 = ['Cairo_Robot_Kit_ESP32S3', 'esp32s3'].filter(function(id) { return profile[id]; });
        if (s3.length) return { ids: s3, name: 'Cairo Robot Kit / ESP32-S3' };
    }
    return null;   // a USB-serial chip (CH340, CP210x...) can be many boards
};

/**
 * Selects the detected board. options.auto: the board was just plugged in, so
 * switch without asking when the workspace is empty; options.quiet: no popup.
 * Returns true if it switched.
 */
Code.suggestBoard = function(port, options) {
    options = options || {};
    var current = Code.getStringParamFromUrl('board', '');
    var ids = port.detected.ids;
    if (ids.indexOf(current) !== -1) return false;               // already right
    var target = ids[0];
    var targetName = profile[target][0].description || target;
    var switchTo = function() {
        var selector = document.getElementById('boardDescriptionSelector');
        selector.value = target;
        Code.changeBoard();
        if (!options.quiet) Code.notify('ok', 'Board selected', targetName + ' on ' + port.address);
    };
    var hasBoard = current && profile[current] && current !== 'none';
    var hasBlocks = Code.workspace.getAllBlocks(false).length > 0;
    // Another board has other pins, so a program that is already there is only moved if the learner says so.
    if (!hasBoard || (options.auto && !hasBlocks)) {
        switchTo();
        return true;
    }
    showCairoToast('success', 'Board detected on ' + port.address,
        'This looks like a ' + port.detected.name + ', but "' + (profile[current][0].description || current) + '" is selected.', 0,
        { label: 'Use ' + targetName, onClick: switchTo });
};

Code.setPortMenuMessage = function(text) {
    var serialMenu = document.getElementById("serialMenu");
    serialMenu.textContent = '';
    var option = document.createElement("option");
    option.value = 'none';
    option.text = text;
    serialMenu.appendChild(option);
};

/** Explains, in plain words, why Cairo Code Agent can't be reached and how to fix it. */
Code.showAgentMissing = function() {
    CairoAgent.diagnose().then(function(d) {
        var text = d.message + (d.steps.length ? '\n\n' + d.steps.map(function(step, i) { return (i + 1) + '. ' + step; }).join('\n') : '');
        showCairoToast('error', d.title, text, 0,
            d.download ? (window.CairoWelcome && CairoWelcome.openDownload
                ? { label: 'Download Cairo Code Agent', onClick: function() { CairoWelcome.openDownload(); } }
                : { label: 'Download Cairo Code Agent', url: CairoAgent.DOWNLOAD_URL }) : null);
    });
};


document.getElementById("closeModalBoards").onclick = function() {
    document.getElementById('overlayForModals').style.display = "none";
    document.getElementById('boardListModal').classList.remove('show');
};
document.getElementById("closeModalPorts").onclick = function() {
    document.getElementById('overlayForModals').style.display = "none";
    document.getElementById('portListModal').classList.remove('show');
};
// When the user clicks anywhere outside of the modal, close it
Code.boardsListModalHide = function(event) {
    if (!document.getElementById('boardListModal').contains(event.target)) {
        document.getElementById('overlayForModals').style.display = "none";
        document.getElementById('boardListModal').classList.remove('show');
    }
};
Code.portsListModalHide = function(event) {
    if (!document.getElementById('portListModal').contains(event.target)) {
        document.getElementById('overlayForModals').style.display = "none";
        document.getElementById('portListModal').classList.remove('show');
    }
};

/**
 * change information in the boards modal
 **/
Code.boardDescription = function() {
    var boardValue = document.getElementById("boardDescriptionSelector").value;
    if (!boardValue || !profile[boardValue])
        boardValue = 'none';
    var board = profile[boardValue][0];
    var details = board.details || {};
    var familyNames = {
        cairo: "Cairo Kits Family",
        esp32: "ESP32 Family",
        arduino: "Arduino Family"
    };

    // Picture (falls back to the "choose a board" image if a file is missing)
    var picture = document.getElementById("board_mini_picture");
    picture.onerror = function() {
        picture.onerror = null;
        picture.src = profile["none"][0].picture;
    };
    picture.setAttribute("src", board.picture);
    picture.setAttribute("alt", board.name || board.description || "");

    // Card text under the picture
    document.getElementById("boardCardFamily").textContent = familyNames[board.family] || "";
    document.getElementById("boardCardName").textContent = board.name || board.description || "";
    document.getElementById("boardCardTagline").textContent = board.tagline || "";

    // Details rows: fill each one, hide the rows that have no value
    var rows = ["connect", "voltage", "voltage_normal", "voltage_maxi", "cpu", "speed",
        "inout", "in_analog", "out_analog", "i_max_out", "i_max3", "i_max_5",
        "flash", "sram", "eeprom", "features"
    ];
    rows.forEach(function(key) {
        var label = document.getElementById("boardModal_" + key);
        var value = document.getElementById("boardModal_" + key + "_span");
        if (!label || !value) return;
        var text = details[key] || "";
        value.textContent = text;
        var show = text !== "";
        label.style.display = show ? "" : "none";
        value.style.display = show ? "" : "none";
        if (value.nextElementSibling && value.nextElementSibling.tagName === "BR")
            value.nextElementSibling.style.display = show ? "" : "none";
    });
    if (MSG['boardModal_features'])
        document.getElementById("boardModal_features").textContent = MSG['boardModal_features'];

    // If the Details panel is open, resize it to fit the new content
    var content = document.getElementById("collapsibleContent");
    if (content && content.style.maxHeight)
        content.style.maxHeight = content.scrollHeight + "px";
};

/**
 * Undo/redo functions
 */
Code.Undo = function() {
    Blockly.getMainWorkspace().undo(0);
};
Code.Redo = function() {
    Blockly.getMainWorkspace().undo(1);
};

/**
 * Starts a new, empty project (asks first when there is something to lose).
 */
Code.newProject = function() {
    var count = Code.workspace.getAllBlocks().length;
    var typed = CairoEditor.typedCode() !== null;
    if (!count && !typed) return;
    CairoDialog.confirm({
        title: 'Start a new project?',
        message: (count ? Blockly.Msg['DELETE_ALL_BLOCKS'].replace('%1', count) : 'The code you typed will be removed.') +
            (count && typed ? '\nThe code you typed will be removed too.' : ''),
        okText: 'New project',
        danger: true
    }, function(ok) {
        if (!ok) return;
        Code.workspace.clear();
        CairoEditor.reset();
    });
};

/**
 * Saves text as a file on the learner's computer.
 */
Code.download = function(fileName, text, type) {
    var link = document.createElement('a');
    link.download = fileName;
    link.href = window.URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' }));
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(function() { window.URL.revokeObjectURL(link.href); link.remove(); }, 1000);
};

/** Explains that a block's generator failed (see Code.generateCode). */
Code.showBlockProblem = function() {
    showCairoToast('error', 'One of your blocks has a problem', 'Undo your last change, or remove the block you added last. Then try again.', 0);
};

/**
 * Saves the program as an Arduino sketch: the code typed in the Code panel, or the code of the blocks.
 */
Code.saveCodeFile = function() {
    var typed = CairoEditor.typedCode();
    var code = typed !== null ? typed : Code.generateCode();
    if (code === null) return Code.showBlockProblem();
    Blockly.prompt(MSG['save_span'], 'code', function(fileName) {
        if (fileName) Code.download(fileName + '.ino', code, 'text/plain');
    });
};

/**
 * Displays a modern non-blocking toast notification inside the platform.
 * @param {'info'|'success'|'error'} type
 * @param {string} title
 * @param {string} message
 * @param {number} [duration=3500] Auto-dismiss delay in ms (0 to stay open)
 * @param {{label: string, url?: string, onClick?: function}} [action] Optional button that opens a web page or runs onClick
 */
function showCairoToast(type, title, message, duration, action) {
    var isBusy = (type === 'info');

    if (duration === undefined) {
        duration = isBusy ? 0 : (type === 'error' ? 6000 : 3500);
    }

    var container = document.getElementById('cairo-toast-container');
    if (!container) {
        if (!isBusy) {
            alert(title + (message ? ': ' + message : ''));
        }
        return { dismiss: function() {} };
    }

    // Clear any existing popup so only one centered card shows at a time
    container.innerHTML = '';

    var icons = {
        success: '✅',
        error: '⚠️'
    };

    var toast = document.createElement('div');
    toast.className = 'cairo-toast ' + (type || 'info');

    if (isBusy) {
        var spinnerEl = document.createElement('div');
        spinnerEl.className = 'cairo-toast-spinner';
        spinnerEl.setAttribute('role', 'progressbar');
        spinnerEl.setAttribute('aria-label', title || 'In progress');
        toast.appendChild(spinnerEl);
    } else {
        var iconEl = document.createElement('div');
        iconEl.className = 'cairo-toast-icon';
        iconEl.textContent = icons[type] || 'ℹ️';
        toast.appendChild(iconEl);
    }

    var titleEl = document.createElement('div');
    titleEl.className = 'cairo-toast-title';
    titleEl.textContent = title;
    toast.appendChild(titleEl);

    if (message) {
        var msgEl = document.createElement('div');
        msgEl.className = 'cairo-toast-msg';
        msgEl.textContent = message;
        toast.appendChild(msgEl);
    }

    var actionsEl = document.createElement('div');
    actionsEl.className = 'cairo-toast-actions';

    if (action && action.onClick) {
        var actionButton = document.createElement('button');
        actionButton.type = 'button';
        actionButton.className = 'cairo-toast-btn cairo-toast-link';
        actionButton.textContent = action.label || 'OK';
        actionButton.addEventListener('click', function() { forceDismiss(); action.onClick(); });
        actionsEl.appendChild(actionButton);
    } else if (action && action.url) {
        var actionBtn = document.createElement('a');
        actionBtn.className = 'cairo-toast-btn cairo-toast-link';
        actionBtn.href = action.url;
        actionBtn.target = '_blank';
        actionBtn.rel = 'noopener';
        actionBtn.textContent = action.label || 'Open';
        actionsEl.appendChild(actionBtn);
    }

    var closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cairo-toast-btn';
    closeBtn.textContent = 'OK';
    actionsEl.appendChild(closeBtn);
    toast.appendChild(actionsEl);

    var autoTimer = null;
    var isDismissed = false;

    function forceDismiss() {
        if (isDismissed) return;
        isDismissed = true;
        if (autoTimer) {
            clearTimeout(autoTimer);
            autoTimer = null;
        }
        toast.classList.remove('show');
        container.classList.remove('has-popup');
        setTimeout(function() {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 200);
    }

    if (!isBusy) {
        closeBtn.addEventListener('click', forceDismiss);
    }

    container.appendChild(toast);
    container.classList.add('has-popup');
    requestAnimationFrame(function() {
        toast.classList.add('show');
    });

    if (!isBusy && duration > 0) {
        autoTimer = setTimeout(forceDismiss, duration);
    }

    // Allow programmatic dismissal when an operation finishes
    return { dismiss: forceDismiss };
}

/**
 * Creates an INO file containing the Arduino code from the Blockly workspace
 * and posts it to http://127.0.0.1/verify/ which will pass it to the
 * Arduino IDE / CLI with the verify action.
 */
Code.verifyCodeFile = function() {
    Code.runJob('verify');
};

/** Compiles the program and sends it to the board through Cairo Code Agent. */
Code.uploadCodeFile = function() {
    var selectedPort = document.getElementById("serialMenu").value;
    if (selectedPort && selectedPort !== 'none') return Code.runJob('upload');
    // No port chosen yet: look for the board, and use it if there's exactly one.
    Code.refreshPorts().then(function() {
        var port = document.getElementById("serialMenu").value;
        if (port && port !== 'none') Code.runJob('upload');
        else showCairoToast('error', 'No port selected', "Plug in your board, then choose its port with 'List COM Port'.");
    });
};

/* ---------------- Verify / Upload with live progress ----------------
 * While Cairo Code Agent works, the progress bar under the code panel shows
 * each step and the output panel fills in live. The result pops up at the end.
 */
Code.jobRunning = false;

Code.runJob = function(mode) {
    if (Code.jobRunning) return;            // one at a time
    var texts = mode === 'upload'
        ? { start: 'Uploading', okTitle: 'Upload Complete', okText: 'Your program is running on the board.', failTitle: 'Upload Failed', failText: 'Check the cable, the port and the output panel.' }
        : { start: 'Verifying', okTitle: 'Program Verified', okText: 'Your program has no errors.', failTitle: 'Verification Failed', failText: 'Check the output panel below.' };

    var typed = CairoEditor.typedCode();
    var code = typed !== null ? typed : Code.generateCode();
    if (code === null) return Code.showBlockProblem();
    var boardId = Code.getStringParamFromUrl('board', '');

    Code.jobRunning = true;
    Code.jobMode = mode;
    Code.ensureOutputVisible();
    Code.output.clear();
    Code.progress.start(texts.start + '…');

    Code.uploadCode(code, boardId, mode, function(status, response, errorInfo) {
        Code.jobRunning = false;
        if (mode === 'upload') Code.autoDetect.quiet(6000);   // the board's port comes back after an upload
        Code.progress.finish(status == 200);
        if (response) Code.showOutput(response);       // older agents send all the output at the end

        if (status == 200) {
            showCairoToast('success', texts.okTitle, texts.okText + (typed !== null ? ' This is the code you typed, not the blocks.' : ''));
            window.CairoAnalytics && CairoAnalytics.event(mode + '-ok', boardId);
        } else if (status === 0) {
            Code.showAgentMissing();
            window.CairoAnalytics && CairoAnalytics.event('agent-missing');
        } else {
            showCairoToast('error', texts.failTitle, errorInfo || texts.failText);
            window.CairoAnalytics && CairoAnalytics.event(mode + '-fail', boardId);
        }
    }, function(event) {
        if (event.t === 'progress') Code.progress.update(event.percent, event.label);
        else if (event.t === 'log') Code.output.append(event.text);
    });
};

/** Opens the output panel a little if it is closed, so the live output can be seen. */
Code.ensureOutputVisible = function() {
    var output = document.getElementById('content_serial');
    var upper = document.getElementById('wrapper_up');
    var WANTED = 170;
    if (!output || !upper || output.offsetHeight >= WANTED) return;   // the learner's own size wins
    var total = upper.offsetHeight + output.offsetHeight;
    if (total < WANTED * 3) return;                                     // small window: leave it
    upper.style.height = (total - WANTED) + 'px';
    output.style.height = WANTED + 'px';
    window.dispatchEvent(new Event('resize'));
    if (window.Blockly && Code.workspace) Blockly.svgResize(Code.workspace);
};

/** The progress bar under the code panel. */
Code.progress = (function() {
    var timer = null, started = 0, hideTimer = null;
    function el(id) { return document.getElementById(id); }
    function setButtons(busy) {
        ['verifyButton', 'uploadButton'].forEach(function(id) {
            var b = el(id);
            if (!b) return;
            b.disabled = busy;
            b.classList.toggle('is-busy', busy);
        });
    }
    function tick() {
        var s = Math.floor((Date.now() - started) / 1000);
        el('cairoProgressTime').textContent = Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2);
    }
    return {
        start: function(label) {
            clearTimeout(hideTimer);
            var box = el('cairoProgress');
            if (!box) return;
            box.hidden = false;
            box.classList.remove('is-done', 'is-failed');
            el('cairoProgressFill').style.width = '2%';
            el('cairoProgressLabel').textContent = label;
            el('cairoProgressPct').textContent = '';
            started = Date.now();
            tick();
            clearInterval(timer);
            timer = setInterval(tick, 1000);    // elapsed time: a cheap text update, once a second
            setButtons(true);
        },
        update: function(percent, label) {
            if (!el('cairoProgress')) return;
            el('cairoProgressFill').style.width = Math.max(2, Math.min(100, percent)) + '%';
            el('cairoProgressPct').textContent = Math.round(percent) + '%';
            if (label) el('cairoProgressLabel').textContent = label;
        },
        finish: function(ok) {
            clearInterval(timer);
            setButtons(false);
            var box = el('cairoProgress');
            if (!box) return;
            box.classList.add(ok ? 'is-done' : 'is-failed');
            if (ok) { el('cairoProgressFill').style.width = '100%'; el('cairoProgressPct').textContent = '100%'; }
            el('cairoProgressLabel').textContent = ok ? 'Done' : 'Stopped with a problem';
            hideTimer = setTimeout(function() { box.hidden = true; }, 6000);
        }
    };
})();

/** The output panel: lines are added in batches, once per screen refresh. */
Code.output = (function() {
    var pending = [], scheduled = false, MAX_LINES = 4000;
    function panel() { return document.getElementById("content_serial"); }
    function flush() {
        scheduled = false;
        var element = panel();
        if (!element || !pending.length) return;
        element.appendChild(document.createTextNode(pending.join('\n') + '\n'));
        pending = [];
        while (element.childNodes.length > MAX_LINES) element.removeChild(element.firstChild);
        element.scrollTop = element.scrollHeight;
    }
    return {
        clear: function() { pending = []; var e = panel(); if (e) e.textContent = ''; },
        append: function(text) {
            pending.push(text);
            if (!scheduled) { scheduled = true; requestAnimationFrame(flush); }
        }
    };
})();

/** Shows text from the agent in the output panel (as plain text, never as HTML). */
Code.showOutput = function(text) {
    var element = document.getElementById("content_serial");
    if (element && text) {
        element.textContent = text;
        element.scrollTop = element.scrollHeight;
    }
};

/** Messages for the agent's answers that aren't a finished job. */
Code.agentErrorText = function(status, text) {
    switch (status) {
        case 400:
        case 403: return text || "Cairo Code Agent refused this request.";
        case 409: return "Cairo Code Agent is busy with another Verify or Upload. Try again in a moment.";
        case 503: return "Cairo Code Agent is still installing its tools. Wait until it says it is ready, then try again.";
        default: return "Unknown error (Status: " + status + ")";
    }
};

/**
 * Sends the program to Cairo Code Agent.
 * mode: 'verify' (compile only) or 'upload' (compile and upload).
 * callback(status, responseText, errorInfo) - status 0 means the agent was not found.
 * onEvent(event) - live progress ({ t: 'progress', percent, label } or { t: 'log', text }).
 */
Code.uploadCode = function(code, boardId, mode, callback, onEvent) {
    // Arduino CLI board identifiers, used when boards_data.js has no upload_arg.
    var boardSpecs = {
        "arduino_nano": "arduino:avr:nano:cpu=atmega328old",
        "arduino_uno": "arduino:avr:uno",
        "Cairo_Robot_Kit_ESP32S3": "esp32:esp32:esp32s3:CDCOnBoot=cdc",
        "esp32s3": "esp32:esp32:esp32s3:CDCOnBoot=cdc",
        "esp32": "esp32:esp32:esp32" //Normal ESP32 dev board
    };

    // Use the board's own Arduino CLI identifier from boards_data.js (upload_arg),
    // then the list above as a backup.
    var selectedBoard = (profile[boardId] && profile[boardId][0].upload_arg) || boardSpecs[boardId];
    if (!selectedBoard || selectedBoard === "none") {
        callback(400, "", "No board selected. Choose your board with 'List Boards' first.");
        return;
    }
    var payload = {
        code: code,
        board: selectedBoard,
        mode: mode, // 'verify' or 'upload'
        port: document.getElementById("serialMenu").value,   // the port chosen in the COM list
        verbose: !!(document.getElementById('detailedCompilation') || {}).checked
    };

    CairoAgent.find(true).then(function(agent) {
        if (!agent) {
            callback(0, "", "Cairo Code Agent isn't running.");
            return;
        }
        if (CairoAgent.supports('build-stream') && window.fetch && window.TextDecoder) Code.streamBuild(payload, callback, onEvent || function() { });
        else Code.legacyBuild(payload, callback);
    });
};

/** Live version: the agent answers with one JSON event per line while it works. */
Code.streamBuild = function(payload, callback, onEvent) {
    var finished = null;
    fetch(CairoAgent.url('/api/build'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).then(function(res) {
        if (!res.ok) {
            return res.text().then(function(text) { callback(res.status, "", Code.agentErrorText(res.status, text)); finished = true; });
        }
        var reader = res.body.getReader();
        var decoder = new TextDecoder();
        var buffer = '';
        function handle(line) {
            if (!line.trim()) return;
            var event;
            try { event = JSON.parse(line); } catch (e) { return; }
            if (event.t === 'done') finished = event;
            else onEvent(event);
        }
        function read() {
            return reader.read().then(function(chunk) {
                if (chunk.done) { handle(buffer); return; }
                buffer += decoder.decode(chunk.value, { stream: true });
                var lines = buffer.split('\n');
                buffer = lines.pop();
                lines.forEach(handle);
                return read();
            });
        }
        return read().then(function() {
            if (finished && finished !== true) callback(finished.ok ? 200 : 500, null, finished.hint);
            else if (!finished) callback(500, null, "Lost the connection to Cairo Code Agent.");
        });
    }).catch(function() {
        if (!finished) callback(500, null, "Lost the connection to Cairo Code Agent.");
    });
};

/** For older Cairo Code Agent versions: one answer at the end. */
Code.legacyBuild = function(payload, callback) {
    var request = new XMLHttpRequest();
    request.onreadystatechange = function() {
        if (request.readyState != 4) return;
        var status = parseInt(request.status);
        var response = request.responseText;
        if (status === 200) return callback(200, response, null);
        if (status === 0) return callback(500, "", "Lost the connection to Cairo Code Agent.");
        if (status === 500) return callback(500, response, request.getResponseHeader('X-Cairo-Hint') || "Something went wrong. Check the output panel below.");
        callback(status, "", Code.agentErrorText(status, response));
    };
    request.open("POST", CairoAgent.url('/api/upload'), true);
    request.setRequestHeader("Content-Type", "application/json");
    request.send(JSON.stringify(payload));
};

/* ---------------- Serial monitor ----------------
 * The monitor, its toolbar and the plotter live in js/cairo_serial.js.
 */
Code.serialMonitor = function() {
    CairoSerial.toggle();
};

/**
 * Saves the blocks as a .cairo file. The board is written in it ("board" on the
 * first tag), because the pins of the blocks belong to that board.
 */
Code.saveXmlBlocklyFile = function() {
    var xml = Blockly.Xml.workspaceToDom(Code.workspace);
    var board = Code.getStringParamFromUrl('board', '');
    if (board && board !== 'none') xml.setAttribute('board', board);
    Blockly.prompt(MSG['save_span'], 'my-cairo-project', function(fileName) {
        if (!fileName) return;
        Code.download(fileName + '.cairo', Blockly.Xml.domToPrettyText(xml), 'text/xml');
        if (CairoEditor.typedCode() !== null)
            Code.notify('plug', 'Your blocks are saved', 'The code you typed is not in this file. Save it with Export Code.');
    });
};

/**
 * Lets the learner choose a .cairo file and opens it.
 */
Code.loadXmlBlocklyFile = function() {
    var input = document.createElement('input');
    input.type = 'file';
    input.id = 'select_file';
    input.accept = '.cairo, .bduino, .xml';
    input.style.display = 'none';
    input.addEventListener('change', function() {
        var file = input.files[0];
        input.remove();
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function() { Code.loadBlocksfromXml(reader.result); };
        reader.onerror = Code.showBadFile;
        reader.readAsText(file);
    });
    var old = document.getElementById('select_file');      // left when the last choice was cancelled
    if (old) old.remove();
    document.body.appendChild(input);
    input.click();
};

/** Explains that a file is not a project. The learner's own blocks are still there. */
Code.showBadFile = function() {
    showCairoToast('error', 'This file could not be opened', 'It is damaged, or it is not a Cairo project. Nothing was changed.', 0);
};

/**
 * Opens a saved project: replaces the blocks in the workspace (asks first when
 * there is something to lose), and chooses the board the project was made for.
 * @param {!string} text The XML of a .cairo file.
 */
Code.loadBlocksfromXml = function(text) {
    var xml;
    try {
        xml = Blockly.Xml.textToDom(text);
        if (xml.nodeName.toLowerCase() !== 'xml') throw new Error('This is not a Blockly file');
        // Try it in a workspace nobody sees, so a damaged file can't touch the learner's blocks.
        var trial = new Blockly.Workspace();
        Blockly.Events.disable();
        try { Blockly.Xml.domToWorkspace(xml, trial); } finally { trial.dispose(); Blockly.Events.enable(); }
    } catch (e) {
        console.error(e);
        return Code.showBadFile();
    }
    var open = function() {
        var board = xml.getAttribute('board');
        Code.workspace.clear();                      // so changeBoard has no old blocks to move
        if (board && board !== 'default' && profile[board] && board !== Code.getStringParamFromUrl('board', '')) Code.changeBoard(board);
        Code.putBlocks(text);
        CairoEditor.reset();
    };
    if (!Code.workspace.getAllBlocks().length && CairoEditor.typedCode() === null) return open();
    CairoDialog.confirm({
        title: 'Open this project?',
        message: 'It replaces the program you have now.',
        okText: 'Open',
        danger: true
    }, function(ok) { if (ok) open(); });
};

/**
 * Replaces the blocks in the workspace. Returns false, with an empty workspace,
 * when they can't be read. Warns when a pin had to change: a dropdown drops
 * a choice that the selected board doesn't have.
 */
Code.putBlocks = function(text) {
    try {
        var xml = Blockly.Xml.textToDom(text);
        // Give every block an id, so warnChangedPins can find it again.
        Array.prototype.forEach.call(xml.querySelectorAll('block, shadow'), function(node) {
            if (!node.getAttribute('id')) node.setAttribute('id', Blockly.utils.genUid());
        });
        Blockly.Xml.clearWorkspaceAndLoadFromXml(xml, Code.workspace);
    } catch (e) {
        console.error('The blocks could not be loaded:', e);
        Code.workspace.clear();
        Code.workspace.setResizesEnabled(true);      // the failed load left it off
        return false;
    }
    Code.warnChangedPins(xml);
    return true;
};

/** Compares the blocks with the XML they came from, and names the board when choices were lost. */
Code.warnChangedPins = function(xml) {
    var changed = 0;
    Array.prototype.forEach.call(xml.getElementsByTagName('field'), function(node) {
        var parent = node.parentNode;
        var block = parent.getAttribute('id') && Code.workspace.getBlockById(parent.getAttribute('id'));
        var field = block && block.getField(node.getAttribute('name'));
        if (field instanceof Blockly.FieldDropdown && !(field instanceof Blockly.FieldVariable) &&
            field.getValue() !== node.textContent) changed++;
    });
    if (!changed) return;
    var board = profile['default'].description;
    var message = (changed === 1 ? '1 block had a pin or a choice' : changed + ' blocks had pins or choices') +
        ' that ' + (board ? 'the ' + board : 'this list') + " doesn't have, so " + (changed === 1 ? 'it' : 'they') + ' changed.\n' +
        (board ? 'Look at the pins in your blocks before you upload.' : 'Choose your board with List Boards, then open your project again.');
    var show = function() { showCairoToast('error', 'Check your pins', message, 0); };
    ((window.CairoLoader && CairoLoader.done) || Promise.resolve()).then(show);
};

/**
 * Add or replace a parameter to the URL.
 *
 * @param {string} name The name of the parameter.
 * @param {string} value Value to set
 * @return {string} The url completed with parameter and value
 */
Code.addReplaceParamToUrl = function(url, param, value) {
    var re = new RegExp("([?&])" + param + "=.*?(&|$)", "i");
    var separator = url.indexOf('?') !== -1 ? "&" : "?";
    if (url.match(re)) {
        return url.replace(re, '$1' + param + "=" + value + '$2');
    } else {
        return url + separator + param + "=" + value;
    }
};

/**
 * Reset workspace and parameters
 */
Code.ResetWorkspace = function() {
    var count = Blockly.mainWorkspace.getAllBlocks(false).length;
    // The title names the action; the message says what will be lost.
    var resetMessage = Blockly.Msg['DELETE_ALL_BLOCKS'].replace('%1', count);
    CairoDialog.confirm({
        title: MSG['resetButton_span'] + '?',
        message: resetMessage + '\n' + (MSG['resetWarning_span'] || 'Your saved settings are cleared too. This cannot be undone.'),
        okText: MSG['resetButton_span'],
        danger: true
    }, function(answer) {
        if (answer) {
            Blockly.Events.disable();
            Blockly.getMainWorkspace().clear();
            Blockly.getMainWorkspace().trashcan.contents_ = [];
            Blockly.getMainWorkspace().trashcan.setLidOpen('false');
            CairoAutosave.stop();
            localStorage.clear();
            sessionStorage.clear();
            Code.renderContent();
            Blockly.Events.enable();
            if (window.location.hash) {
                window.location.hash = '';
            }
            window.location = window.location.protocol + '//' + window.location.host + window.location.pathname;
        }
    });
};

/**
 * Change font size in blocks in all workspace
 */
Code.changeRenderingConstant = function(value) {
    var type = document.getElementById('rendering-constant-selector').value;
    switch (type) {
        case 'fontSizeBlocks':
            var fontStyle = {
                'size': value
            };
            Blockly.getMainWorkspace().getTheme().setFontStyle(fontStyle);
            editor.setOptions({
                fontSize: value + "pt"
            });
        case 'fontSizePage':
            // fontSizePageModify('access', value);
        case 'fontSpacingPage':
            // document.body.style.fontSize = value + 'px';
    }
    // Refresh theme.
    Blockly.getMainWorkspace().setTheme(Blockly.getMainWorkspace().getTheme());
};


/**
 * Hide/show the help modal.
 * @param {boolean} state The state of the checkbox. True if checked, false
 *     otherwise.
 */
var HelpModalDisplay_ = false;

function toggleDisplayHelpModal() {
    if (!HelpModalDisplay_) {
        window.CairoAnalytics && CairoAnalytics.event('help-open');
        document.getElementById('helpModal').style.display = 'block';
        document.getElementById('helpModal').classList.add('show');
        document.getElementById('helpModal').style.left = (top.innerWidth - document.getElementById('helpModal').offsetWidth) / 2 + "px";
        document.getElementById('helpModal').style.top = (top.innerHeight - document.getElementById('helpModal').offsetHeight) / 2 + "px";
        helpButton.className = 'iconButtonsClicked';
    } else {
        document.getElementById('helpModal').style.display = 'none';
        document.getElementById('helpModal').classList.remove('show');
        helpButton.className = 'iconButtons';
    }
    HelpModalDisplay_ = !HelpModalDisplay_;
}
// Start automatic board detection once the page has loaded.
window.addEventListener('load', function() { Code.autoDetect.init(); });
