/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Helper functions for buttons visible in UI.
 * @author scanet@libreduc.cc (SebCanet)
 */

/*
 * auto save and restore blocks
 */
function auto_save_and_restore_blocks() {
    // Store the blocks for the duration of the reload.
    // MSIE 11 does not support sessionStorage on file:// URLs.
    if (window.sessionStorage) {
        var xml = Blockly.Xml.workspaceToDom(Blockly.getMainWorkspace());
        var text = Blockly.Xml.domToText(xml);
        window.sessionStorage.loadOnceBlocks = text;
    }
};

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
 * Copy code from div code_peek in clipboard system
 */
Code.copyToClipboard = function() {
    if (document.selection) { // IE
        var range = document.body.createTextRange();
        range.moveToElementText(document.getElementsByClassName("ace_content")[0]);
        range.select();
        document.execCommand("copy");
    } else if (window.getSelection) {
        // var range = document.createRange();
        // range.selectNode(document.getElementsByClassName("ace_content")[0]);
        // window.getSelection().removeAllRanges();
        // window.getSelection().addRange(range);
        // }
        // document.execCommand("copy");
        navigator.clipboard.writeText(document.getElementsByClassName("ace_content")[0].innerText)
            .then(() => { console.log('Code copied!') })
            .catch((error) => { console.log('Copy failed! ${error}') });
    }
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

Code.refreshPorts = function() {
    var serialMenu = document.getElementById("serialMenu");
    var previous = serialMenu.value;
    Code.setPortMenuMessage('Scanning...');

    CairoAgent.find().then(function(agent) {
        if (!agent) {
            Code.setPortMenuMessage('Cairo Code Agent is not running');
            Code.showAgentMissing();
            return;
        }
        return fetch(CairoAgent.url('/api/list-ports'), { cache: 'no-store' })
            .then(function(response) {
                if (response.status === 503) throw new Error('installing');
                if (!response.ok) throw new Error('HTTP ' + response.status);
                return response.json();
            })
            .then(function(ports) {
                if (!ports.length) {
                    Code.setPortMenuMessage('No devices found');
                    return;
                }
                serialMenu.textContent = '';
                ports.forEach(function(port) {
                    var option = document.createElement("option");
                    option.value = port;
                    option.text = port;
                    serialMenu.appendChild(option);
                });
                if (ports.indexOf(previous) !== -1) serialMenu.value = previous;
            });
    }).catch(function(err) {
        console.error("Port fetch error:", err);
        Code.setPortMenuMessage(err.message === 'installing' ? 'Cairo Code Agent is still installing its tools' : 'Could not scan the ports');
    });
};

Code.setPortMenuMessage = function(text) {
    var serialMenu = document.getElementById("serialMenu");
    serialMenu.textContent = '';
    var option = document.createElement("option");
    option.value = 'none';
    option.text = text;
    serialMenu.appendChild(option);
};

/** Explains how to get Cairo Code Agent when it can't be found. */
Code.showAgentMissing = function() {
    showCairoToast('error', "Cairo Code Agent isn't running",
        'Start the Cairo Code Agent app on this computer, then try again. ' +
        "Don't have it yet? Download it for free.", 0,
        { label: 'Download Cairo Code Agent', url: CairoAgent.DOWNLOAD_URL });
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
 * Luanch blockFatcory with language argument
 */
Code.BlockFactory = function() {
    var lang = Code.getStringParamFromUrl('lang', '');
    if (!lang) {
        lang = "en";
    }
    parent.open('tools/blockFactory/blockFactory.html?lang=' + lang);
};

/**
 * Creates an INO file containing the Arduino code from the Blockly workspace and
 * prompts the users to save it into their local file system.
 */
Code.newProject = function() {
    var count = Code.workspace.getAllBlocks().length;
    if (count > 0) {
        Blockly.confirm(Blockly.Msg['DELETE_ALL_BLOCKS'].replace('%1', count), function(confirm) {
            if (confirm)
                Code.workspace.clear();
            return true;
        });
    }
};

/**
 * Creates an INO file containing the Arduino code from the Blockly workspace and
 * prompts the users to save it into their local file system.
 */
Code.saveCodeFile = function() {
    var utc = new Date().toJSON().slice(0, 10).replace(/-/g, '_');
    var dataToSave = Blockly.Arduino.workspaceToCode(Code.workspace);
    var blob = new Blob([dataToSave], {
        type: 'text/plain;charset=utf-8'
    });
    Blockly.prompt(MSG['save_span'], 'code', function(fileNameSave) {
        if (fileNameSave) {
            var fakeDownloadLink = document.createElement("a");
            fakeDownloadLink.download = fileNameSave + ".ino";
            fakeDownloadLink.href = window.URL.createObjectURL(blob);
            fakeDownloadLink.onclick = function destroyClickedElement(event) {
                document.body.removeChild(event.target);
            };
            fakeDownloadLink.style.display = "none";
            document.body.appendChild(fakeDownloadLink);
            fakeDownloadLink.click();
        }
    });
};



/**
 * Displays a modern non-blocking toast notification inside the platform.
 * @param {'info'|'success'|'error'} type
 * @param {string} title
 * @param {string} message
 * @param {number} [duration=3500] Auto-dismiss delay in ms (0 to stay open)
 * @param {{label: string, url: string}} [action] Optional button that opens a web page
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

    if (action && action.url) {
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
    var code = Blockly.Arduino.workspaceToCode(Code.workspace);
    var boardId = Code.getStringParamFromUrl('board', '');

    var pendingToast = showCairoToast('info', 'Verifying Program', 'Checking your program for errors...', 0);

    Code.uploadCode(code, boardId, 'verify',
        function(status, response, errorInfo) {
            if (pendingToast) pendingToast.dismiss();
            Code.showOutput(response);

            if (status == 200) {
                showCairoToast('success', 'Program Verified', 'Your program has no errors.');
            } else if (status === 0) {
                Code.showAgentMissing();
            } else {
                showCairoToast('error', 'Verification Failed', errorInfo || 'Check the output panel below.');
            }
        });
};

/**
 * Creates an INO file containing the Arduino code from the Blockly workspace
 * and posts it to http://127.0.0.1/upload/ which will pass it to the
 * Arduino IDE / CLI with the upload action.
 */
Code.uploadCodeFile = function() {
    var code = Blockly.Arduino.workspaceToCode(Code.workspace);
    var boardId = Code.getStringParamFromUrl('board', '');

    var selectedPort = document.getElementById("serialMenu").value;
    if (!selectedPort || selectedPort === 'none') {
        showCairoToast('error', 'No port selected', "Plug in your board, then choose its port with 'List COM Port'.");
        return;
    }

    var pendingToast = showCairoToast('info', 'Uploading Program', 'Sending your program to the board...', 0);

    Code.uploadCode(code, boardId, 'upload',
        function(status, response, errorInfo) {
            if (pendingToast) pendingToast.dismiss();
            Code.showOutput(response);

            if (status == 200) {
                showCairoToast('success', 'Upload Complete', 'Your program is running on the board.');
            } else if (status === 0) {
                Code.showAgentMissing();
            } else {
                showCairoToast('error', 'Upload Failed', errorInfo || 'Check the cable, the port and the output panel.');
            }
        });
};

/** Shows text from the agent in the output panel (as plain text, never as HTML). */
Code.showOutput = function(text) {
    var element = document.getElementById("content_serial");
    if (element && text) {
        element.textContent = text;
        element.scrollTop = element.scrollHeight;
    }
};

/**
 * Sends the program to Cairo Code Agent.
 * mode: 'verify' (compile only) or 'upload' (compile and upload).
 * callback(status, responseText, errorInfo) - status 0 means the agent was not found.
 */
Code.uploadCode = function(code, boardId, mode, callback) {
    // Arduino CLI board identifiers, used when boards.json has no upload_arg.
    var boardSpecs = {
        "arduino_nano": "arduino:avr:nano:cpu=atmega328old",
        "arduino_uno": "arduino:avr:uno",
        "Cairo_Robot_Kit_ESP32S3": "esp32:esp32:esp32s3:CDCOnBoot=cdc",
        "esp32s3": "esp32:esp32:esp32s3:CDCOnBoot=cdc",
        "esp32": "esp32:esp32:esp32" //Normal ESP32 dev board
    };

    // Use the board's own Arduino CLI identifier from boards.json (upload_arg),
    // then the list above as a backup.
    var selectedBoard = (profile[boardId] && profile[boardId][0].upload_arg) || boardSpecs[boardId];
    if (!selectedBoard || selectedBoard === "none") {
        callback(400, "", "No board selected. Choose your board with 'List Boards' first.");
        return;
    }
    // Use the selected port from the COM List dropdown menu
    var selectedPort = document.getElementById("serialMenu").value;

    CairoAgent.find(true).then(function(agent) {
        if (!agent) {
            callback(0, "", "Cairo Code Agent isn't running.");
            return;
        }
        var request = new XMLHttpRequest();
        request.onreadystatechange = function() {
            if (request.readyState != 4) return;

            var status = parseInt(request.status);
            var response = request.responseText;
            var hint = request.getResponseHeader('X-Cairo-Hint');
            var errorInfo = null;

            switch (status) {
                case 200:
                    break;
                case 0:
                    errorInfo = "Lost the connection to Cairo Code Agent.";
                    break;
                case 400:
                case 403:
                    errorInfo = response || "Cairo Code Agent refused this request.";
                    response = "";
                    break;
                case 409:
                    errorInfo = "Cairo Code Agent is busy with another Verify or Upload. Try again in a moment.";
                    response = "";
                    break;
                case 503:
                    errorInfo = "Cairo Code Agent is still installing its tools. Wait until it says it is ready, then try again.";
                    response = "";
                    break;
                case 500:
                    errorInfo = hint || "Something went wrong. Check the output panel below.";
                    break;
                default:
                    errorInfo = "Unknown error (Status: " + status + ")";
                    break;
            }
            callback(status === 0 ? 500 : status, response, errorInfo);
        };

        request.open("POST", CairoAgent.url('/api/upload'), true);
        request.setRequestHeader("Content-Type", "application/json");
        request.send(JSON.stringify({
            code: code,
            board: selectedBoard,
            mode: mode, // 'verify' or 'upload'
            port: selectedPort
        }));
    });
};

/* ---------------- Serial monitor ----------------
 * Runs through Cairo Code Agent. During an upload the agent pauses the
 * monitor (the board's port can only be used by one program at a time) and
 * starts it again afterwards.
 */
var isMonitoring = false;
var monitorSocketReady = false;

Code.setMonitorButton = function(on) {
    isMonitoring = on;
    var button = document.getElementById('serialConnectButton');
    if (!button) return;
    button.classList.toggle('monitoring', on);
    button.title = on ? 'Stop the serial monitor' : 'Start the serial monitor';
};

Code.appendSerial = function(text) {
    var element = document.getElementById("content_serial");
    if (!element) return;
    element.textContent += text;
    if (element.textContent.length > 100000) element.textContent = element.textContent.slice(-80000);   // keep it light
    element.scrollTop = element.scrollHeight; // Auto-scroll
};

Code.serialMonitor = function() {
    const port = document.getElementById('serialMenu').value;
    const element = document.getElementById("content_serial");

    if (isMonitoring) {
        CairoAgent.socket().then(function(socket) { if (socket) socket.emit('stop-monitor'); });
        Code.appendSerial("\n--- Monitor Stopped ---\n");
        Code.setMonitorButton(false);
        return;
    }

    // Safety check: Don't start if no real port is selected
    if (port === "none" || !port) {
        showCairoToast('error', 'No port selected', "Choose your board's port with 'List COM Port' first.");
        return;
    }

    CairoAgent.socket().then(function(socket) {
        if (!socket) {
            Code.showAgentMissing();
            return;
        }
        if (!monitorSocketReady) {
            monitorSocketReady = true;
            // Data coming from the board
            socket.on('serial-data', function(data) { Code.appendSerial(data); });
            // The agent tells us when the monitor really starts, stops or pauses for an upload
            socket.on('monitor-state', function(state) {
                if (state.running) Code.setMonitorButton(true);
                else if (state.reason === 'error' && isMonitoring) {
                    Code.appendSerial("\n--- Monitor closed: is the board still connected? ---\n");
                    Code.setMonitorButton(false);
                }
            });
            socket.on('disconnect', function() {
                if (isMonitoring) Code.appendSerial("\n--- Lost the connection to Cairo Code Agent ---\n");
                Code.setMonitorButton(false);
            });
        }
        if (element) element.textContent = "--- Monitor Started on " + port + " ---\n";
        socket.emit('start-monitor', { port: port, baud: 115200 });
        Code.setMonitorButton(true);
    });
};

/**
 * Creates an XML file containing the blocks from the Blockly workspace and
 * prompts the users to save it into their local file system.
 */
Code.saveXmlBlocklyFile = function() {
    var xmlData = Blockly.Xml.workspaceToDom(Code.workspace);
    var dataToSave = Blockly.Xml.domToPrettyText(xmlData);
    var blob = new Blob([dataToSave], {
        type: 'text/xml;charset=utf-8'
    });
    Blockly.prompt(MSG['save_span'], 'my-cairo-project', function(fileNameSave) {
        if (fileNameSave) {
            var fakeDownloadLink = document.createElement("a");
            fakeDownloadLink.download = fileNameSave + ".cairo";
            fakeDownloadLink.href = window.URL.createObjectURL(blob);
            fakeDownloadLink.onclick = function destroyClickedElement(event) {
                document.body.removeChild(event.target);
            };
            fakeDownloadLink.style.display = "none";
            document.body.appendChild(fakeDownloadLink);
            fakeDownloadLink.click();
        }
    });
};

/**
 * Load blocks from local file.
 */
Code.loadXmlBlocklyFile = function() {
    // Create event listener function
    var parseInputXMLfile = function(e) {
        var files = e.target.files;
        var reader = new FileReader();
        reader.onloadend = function() {
            var success = false;
            if (reader.result != null) {
                Code.loadBlocksfromXml(reader.result);
                success = true;
            }
            if (success) {
                Code.workspace.render();
            } else {
                Blockly.alert(MSG['badXml'], callback);
            }
        };
        reader.readAsText(files[0]);
    };
    // Create once invisible browse button with event listener, and click it
    var selectFile = document.getElementById('select_file');
    if (selectFile === null) {
        var selectFileDom = document.createElement('INPUT');
        selectFileDom.type = 'file';
        selectFileDom.id = 'select_file';
        selectFileDom.accept = '.cairo, .bduino, .xml';
        selectFileDom.style.display = 'none';
        document.body.appendChild(selectFileDom);
        selectFile = document.getElementById('select_file');
        selectFile.addEventListener('change', parseInputXMLfile, false);
    }

    selectFile.onclick = function destroyClickedElement(event) {
        document.body.removeChild(event.target);
    };

    selectFile.click();
};

/**
 * Parses the XML from its input to generate and replace the blocks in the
 * Blockly workspace.
 * @param {!string} defaultXml String of XML code for the blocks.
 * @return {!boolean} Indicates if the XML into blocks parse was successful.
 */
Code.loadBlocksfromXml = function(defaultXml) {
    var count = Code.workspace.getAllBlocks().length;
    var xml = Blockly.Xml.textToDom(defaultXml);
    if (count > 0) {
        Blockly.confirm(MSG['loadXML_span'], function(confirm) {
            if (confirm)
                Code.workspace.clear();
            Blockly.Xml.domToWorkspace(xml, Code.workspace);
            return true;
        });
    } else {
        Blockly.Xml.domToWorkspace(xml, Code.workspace);
        return true;
    }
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
            window.removeEventListener('unload', auto_save_and_restore_blocks, false);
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