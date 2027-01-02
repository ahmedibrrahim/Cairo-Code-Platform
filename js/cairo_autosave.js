/**
 * Cairo Coding Playground - automatic saving
 * Make Some Stuff (makesomestuff.org)
 *
 * Keeps the learner's program in the browser, so it is still there after a
 * reload, a closed tab or a closed window.
 *
 *  - Saves a moment after every change, and when the page is hidden or closed.
 *  - sessionStorage holds this tab's program (so two tabs don't mix after a
 *    reload). localStorage holds the last program changed in any tab, used when
 *    the playground is opened again.
 *  - The board is saved with the blocks: the pin lists depend on it, so blocks
 *    must be loaded with the board they were made for.
 *  - Code typed in the Code panel is saved too (see js/cairo_editor.js).
 *
 * Code.init calls useSavedBoard() first, then restore(), then start().
 * Reset calls stop(), so the program it deletes isn't saved again.
 */
'use strict';

var CairoAutosave = (function () {
    var KEY = 'cairoProject';
    var WAIT = 400;              // ms after the last change
    var saved = null;            // what was found when the page opened
    var timer = null, dirty = false, running = false, warned = false;

    function read(where) {
        try {
            var data = JSON.parse(window[where].getItem(KEY) || 'null');
            return data && typeof data.blocks === 'string' ? data : null;
        } catch (e) { return null; }
    }

    /** The program to bring back: this tab's own, or the last one from any tab. */
    function find() {
        var own = read('sessionStorage');
        if (own) { own.sameTab = true; return own; }
        try {
            // Left by the language menu (Code.changeLanguage).
            var once = sessionStorage.getItem('loadOnceBlocks');
            if (once) return { blocks: once, sameTab: true };
        } catch (e) { /* storage is blocked */ }
        return read('localStorage');
    }

    /** Before the blocks are built: choose the board the saved program was made for. */
    function useSavedBoard() {
        saved = find();
        try { sessionStorage.removeItem('loadOnceBlocks'); } catch (e) { }
        var board = saved && saved.board;
        if (!board || board === 'none' || !profile[board]) return;
        if (Code.getStringParamFromUrl('board', '') === board) return;
        history.replaceState(null, '', Code.addReplaceParamToUrl(location.pathname + location.search, 'board', board));
    }

    /** Puts the saved program back in the workspace. */
    function restore() {
        if (!saved) return;
        var program = saved;
        saved = null;
        if (!Code.putBlocks(program.blocks)) {
            whenVisible(function () {
                showCairoToast('error', 'Your last program could not be opened',
                    'You can keep a copy of it as a file, and ask for help.', 0,
                    { label: 'Save a copy', onClick: function () { Code.download('my-cairo-project.cairo', program.blocks, 'text/xml'); } });
            });
            return;
        }
        if (typeof program.code === 'string') {
            Code.renderContent();
            CairoEditor.restore(program.code);
        }
        if (!program.sameTab) {
            whenVisible(function () {
                Code.notify('ok', 'Your last program is back', 'To start a new one, open the menu and press New project.');
            });
        }
    }

    function whenVisible(fn) {
        ((window.CairoLoader && CairoLoader.done) || Promise.resolve()).then(function () { setTimeout(fn, 300); });
    }

    function save() {
        clearTimeout(timer);
        if (!running || !dirty) return;
        dirty = false;
        var typed = CairoEditor.typedCode();
        var empty = typed === null && !Code.workspace.getAllBlocks(false).length && !Code.workspace.getTopComments(false).length;
        try {
            if (empty) {
                sessionStorage.removeItem(KEY);
                localStorage.removeItem(KEY);
                return;
            }
            var data = JSON.stringify({
                version: 1,
                board: Code.getStringParamFromUrl('board', '') || 'none',
                blocks: Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(Code.workspace)),
                code: typed
            });
            sessionStorage.setItem(KEY, data);
            localStorage.setItem(KEY, data);
        } catch (e) {
            console.error('Automatic saving failed:', e);
            if (warned) return;
            warned = true;
            Code.notify('plug', 'Your program is not being saved', 'This browser has no room for it. Use Save as Cairo Code file in the menu.');
        }
    }

    /** Something changed: save soon. */
    function changed() {
        if (!running) return;
        dirty = true;
        clearTimeout(timer);
        timer = setTimeout(save, WAIT);
    }

    function start() {
        running = true;
        Code.workspace.addChangeListener(function (event) {
            if (event.type !== Blockly.Events.UI) changed();
        });
        // These two run reliably when a tab is hidden, closed or reloaded.
        document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') save(); });
        window.addEventListener('pagehide', save);
    }

    function stop() {
        running = false;
        clearTimeout(timer);
    }

    return { useSavedBoard: useSavedBoard, restore: restore, start: start, changed: changed, stop: stop };
})();
