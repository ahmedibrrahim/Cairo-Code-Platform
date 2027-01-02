/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Helper functions for selecting and changing boards.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */

'use strict';

goog.provide('Blockly.Boards');

//set default profile
profile.default = profile["none"][0];

/**
 * Set board when click in board modal
 */
Code.setBoard = function () {
    var boardId = Code.getStringParamFromUrl('board', '');
    if (!boardId || !profile[boardId]) {
        boardId = "none";
    }
    document.getElementById('boardMenu').value = boardId;
    profile.default = profile[boardId][0];
	// change tooltip & info when a board is selected
	if (boardId != "none") {
		document.getElementById('boardButton').classList.add('active');
		document.getElementById('boardButton').title = profile["default"].description;
		document.getElementById('boardButton').onmouseover = function () {
			document.getElementById("content_hoverButton").textContent = profile["default"].description;
		};
		document.getElementById('boardButton').onmouseout = function () {
			document.getElementById("content_hoverButton").textContent = "";
		};
	}
		else {
			document.getElementById('boardButton').classList.remove('active');
			document.getElementById('boardButton').title = MSG['boardButtonSpan'];
			document.getElementById('boardButton').onmouseover = function () {
				document.getElementById("content_hoverButton").textContent = MSG['boardButtonSpan'];
			};
			document.getElementById('boardButton').onmouseout = function () {
				document.getElementById("content_hoverButton").textContent = "";
			};
		}
};

/**
 * Set board throught URL
 */
Code.changeBoard = function (boardId)  {
    // boardId (optional): choose this board instead of the one picked in the board list
    var boardMenu = document.getElementById('boardDescriptionSelector');
    var newBoard = encodeURIComponent(boardId || boardMenu.options[boardMenu.selectedIndex].value);
    var search = window.location.search;
    if (search.length <= 1) {
        search = '?board=' + newBoard;
    } else if (search.match(/[?&]board=[^&]*/)) {
        search = search.replace(/([?&]board=)[^&]*/, '$1' + newBoard);
    } else {
        search = search.replace(/\?/, '?board=' + newBoard + '&');
    }
    if (!profile[newBoard]) {
        newBoard = "none";
    }
    // No board has no pins, so going back to "none" would wipe the pins of the
    // blocks. The chosen board stays until another one is chosen.
    if (newBoard === "none" && profile["default"]._id !== "none") {
        document.getElementById('overlayForModals').style.display = "none";
        document.getElementById('boardListModal').classList.remove('show');
        return;
    }
    profile["default"] = profile[newBoard][0];
	document.getElementById("boardDescriptionSelector").selectedIndex = newBoard;
	document.getElementById("boardDescriptionSelector").value = newBoard;
	document.getElementById("boardSelected_span").textContent = profile["default"].description;
	var portNow = document.getElementById('serialMenu').value;
	document.getElementById("portSelected_span").textContent = portNow && portNow !== 'none' ? ' : ' + portNow : '';
	// Keep the page address valid on any host (localhost, 127.0.0.1, or a website).
	// It replaces the old address: with a new history entry, the browser's Back button
	// would change the board in the address but not the blocks.
	window.history.replaceState({}, "blocklyduino", window.location.pathname + search);
	// "reboot" elements
	document.getElementById('overlayForModals').style.display = "none";
	document.getElementById('boardListModal').classList.remove('show');
	Code.setBoard();
	// Show this board's blocks, and rebuild the blocks already in the workspace
	// so their pin lists match the new board.
	Code.workspace.updateToolbox(Code.buildToolbox());
	Code.putBlocks(Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(Code.workspace)));
}
;

/**
 * Set COM port
 */
Code.setPort = function ()  {
    var serialPortMenu = document.getElementById('serialMenu');
    // Show the port name as-is (e.g. /dev/cu.usbserial-0001), not URL-encoded
    var newPort = serialPortMenu.selectedIndex >= 0 ? serialPortMenu.options[serialPortMenu.selectedIndex].value : 'none';
	document.getElementById('overlayForModals').style.display = "none";
	document.getElementById('portListModal').classList.remove('show');
	document.getElementById("portSelected_span").textContent = newPort && newPort !== 'none' ? ' : ' + newPort : '';
	if (newPort && newPort != 'none') {
		document.getElementById('serialButton').classList.add('active');
		document.getElementById('serialButton').title = newPort;
		document.getElementById('serialButton').onmouseover = function () {
			document.getElementById("content_hoverButton").textContent = newPort;
		};
		document.getElementById('serialButton').onmouseout = function () {
			document.getElementById("content_hoverButton").textContent = "";
		}
	}
		else {
			document.getElementById('serialButton').classList.remove('active');
			document.getElementById('serialButton').title = MSG['serialButtonSpan'];
			document.getElementById('serialButton').onmouseover = function () {
				document.getElementById("content_hoverButton").textContent = MSG['serialButtonSpan'];
			};
			document.getElementById('serialButton').onmouseout = function () {
				document.getElementById("content_hoverButton").textContent = "";
			};
		}
}
;