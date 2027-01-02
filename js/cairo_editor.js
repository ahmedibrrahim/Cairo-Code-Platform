/**
 * Cairo Coding Playground - the Code panel
 * Make Some Stuff (makesomestuff.org)
 *
 * READ-ONLY (the switch is off): the panel shows the code the blocks write.
 * EDITING (the switch is on): the learner can type in it. From the first typed
 * change, the typed code is the program: Verify, Upload, Export Code and Copy
 * use it, and block changes don't replace it. Blocks can't read typed code, so
 * switching back to READ-ONLY asks first, then shows the blocks' code again.
 *
 *   CairoEditor.show(code)    new code from the blocks
 *   CairoEditor.typedCode()   the learner's own code, or null when the blocks' code is used
 *   CairoEditor.reset()       back to READ-ONLY, for a new or opened project
 */
'use strict';

var CairoEditor = (function () {
    var fromBlocks = '';         // the code the blocks write now
    var typed = false;           // has the learner changed it?
    var filling = false;         // this file is changing the text, not the learner
    var told = false;            // the "typed code is kept" notice was shown

    function box() { return document.querySelector('#editorReadOnlyToggle input'); }

    function init() {
        box().checked = false;       // Firefox keeps switches as they were across a reload
        editor.session.on('change', function () {
            if (filling) return;
            typed = editor.getValue() !== fromBlocks;
            if (!typed) told = false;
            CairoAutosave.changed();
        });
    }

    function fill(text) {
        if (editor.getValue() === text) return;
        var scroll = editor.session.getScrollTop();
        filling = true;
        editor.setValue(text, -1);
        filling = false;
        editor.session.setScrollTop(scroll);
        editor.session.getUndoManager().reset();     // Ctrl+Z only undoes the learner's typing
    }

    function setEditing(on) {
        box().checked = on;
        editor.setOptions({ readOnly: !on });
    }

    function show(code) {
        var changed = code !== fromBlocks;
        fromBlocks = code;
        if (!typed) return fill(code);
        if (changed && !told) {
            told = true;
            Code.notify('plug', 'Your typed code is still used', 'The blocks changed, but the code you typed stays as it is. Turn off EDITING to use the blocks again.');
        }
    }

    /** The READ-ONLY / EDITING switch was clicked. */
    function toggle(on) {
        if (on) {
            setEditing(true);
            editor.focus();
            Code.notify('ok', 'You can type in the code now', 'Verify and Upload will use the code you type.');
            return;
        }
        if (!typed) return setEditing(false);
        box().checked = true;                         // until the learner has answered
        CairoDialog.confirm({
            title: 'Use the blocks again?',
            message: 'The code you typed will be removed, and the code from your blocks comes back.\nTo keep a copy, press Cancel and use Export Code in the menu.',
            okText: 'Remove my typing',
            danger: true
        }, function (ok) {
            if (ok) reset();
        });
    }

    function reset() {
        typed = told = false;
        setEditing(false);
        fill(fromBlocks);
        CairoAutosave.changed();
    }

    /** Brings back typed code after a reload. */
    function restore(code) {
        setEditing(true);
        fill(code);
        typed = code !== fromBlocks;
    }

    return {
        init: init,
        show: show,
        toggle: toggle,
        reset: reset,
        restore: restore,
        typedCode: function () { return typed ? editor.getValue() : null; }
    };
})();
