/**
 * Cairo Coding Playground - dialogs
 * Make Some Stuff (makesomestuff.org)
 *
 * One modern dialog window used for every "alert", "confirm" and "prompt" in
 * the platform (Reset, New project, Load file, Save file name, ...).
 * It replaces Blockly.alert / Blockly.confirm / Blockly.prompt, so every part of
 * the platform that already calls those gets the new look automatically.
 *
 * Use it directly for richer dialogs:
 *   CairoDialog.confirm({
 *       title: 'Reset?', message: 'This cannot be undone.',
 *       okText: 'Reset', danger: true
 *   }, function (ok) { ... });
 *
 * Keyboard: Enter = confirm, Escape = cancel.
 */
'use strict';

var CairoDialog = (function () {
    var root = null;
    var current = null;

    function msg(key, fallback) {
        return (window.Blockly && Blockly.Msg && Blockly.Msg[key]) || fallback;
    }

    function build() {
        root = document.createElement('div');
        root.id = 'cairo-dialog';
        root.setAttribute('aria-hidden', 'true');
        root.innerHTML =
            '<div class="cairo-dialog-card" role="dialog" aria-modal="true" aria-labelledby="cairo-dialog-title" aria-describedby="cairo-dialog-message">' +
            '  <div class="cairo-dialog-icon" aria-hidden="true"></div>' +
            '  <div class="cairo-dialog-body">' +
            '    <h2 id="cairo-dialog-title" class="cairo-dialog-title"></h2>' +
            '    <p id="cairo-dialog-message" class="cairo-dialog-message"></p>' +
            '    <input id="cairo-dialog-input" class="cairo-dialog-input" type="text" autocomplete="off" spellcheck="false" />' +
            '  </div>' +
            '  <div class="cairo-dialog-actions">' +
            '    <button type="button" class="cairo-dialog-btn cairo-dialog-cancel"></button>' +
            '    <button type="button" class="cairo-dialog-btn cairo-dialog-ok"></button>' +
            '  </div>' +
            '</div>';
        document.body.appendChild(root);

        root.querySelector('.cairo-dialog-ok').addEventListener('click', function () { close(true); });
        root.querySelector('.cairo-dialog-cancel').addEventListener('click', function () { close(false); });
        root.addEventListener('mousedown', function (e) {
            if (e.target === root) close(false);          // click outside the card
        });
        document.addEventListener('keydown', function (e) {
            if (!current) return;
            if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(false); }
            if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); close(true); }
        }, true);
    }

    /**
     * @param {Object} o
     *   kind:    'alert' | 'confirm' | 'prompt'
     *   title, message, defaultValue, okText, cancelText
     *   danger:  true to style the main button as a destructive action
     *   onClose: function(ok, value)
     */
    function open(o) {
        if (!root) build();
        if (current) close(false);
        current = o;

        var card = root.querySelector('.cairo-dialog-card');
        card.className = 'cairo-dialog-card is-' + o.kind + (o.danger ? ' is-danger' : '');

        var title = root.querySelector('.cairo-dialog-title');
        title.textContent = o.title || '';
        title.style.display = o.title ? '' : 'none';
        root.querySelector('.cairo-dialog-message').textContent = o.message || '';

        var input = root.querySelector('.cairo-dialog-input');
        input.style.display = o.kind === 'prompt' ? '' : 'none';
        input.value = o.defaultValue || '';

        var ok = root.querySelector('.cairo-dialog-ok');
        var cancel = root.querySelector('.cairo-dialog-cancel');
        ok.textContent = o.okText || msg('IOS_OK', 'OK');
        cancel.textContent = o.cancelText || msg('IOS_CANCEL', 'Cancel');
        cancel.style.display = o.kind === 'alert' ? 'none' : '';

        root.classList.add('is-open');
        root.setAttribute('aria-hidden', 'false');
        setTimeout(function () {
            if (o.kind === 'prompt') { input.focus(); input.select(); }
            else (o.danger ? cancel : ok).focus();      // safe default for risky actions
        }, 30);
    }

    function close(confirmed) {
        if (!current) return;
        var o = current;
        current = null;
        var value = root.querySelector('.cairo-dialog-input').value;
        root.classList.remove('is-open');
        root.setAttribute('aria-hidden', 'true');
        if (typeof o.onClose === 'function') {
            if (o.kind === 'prompt') o.onClose(confirmed, confirmed ? value : null);
            else o.onClose(confirmed);
        }
    }

    return {
        alert: function (opts, callback) {
            if (typeof opts === 'string') opts = { message: opts };
            opts.kind = 'alert';
            opts.onClose = function () { if (callback) callback(); };
            open(opts);
        },
        confirm: function (opts, callback) {
            if (typeof opts === 'string') opts = { message: opts };
            opts.kind = 'confirm';
            opts.onClose = function (ok) { if (callback) callback(ok); };
            open(opts);
        },
        prompt: function (opts, callback) {
            if (typeof opts === 'string') opts = { message: opts };
            opts.kind = 'prompt';
            opts.onClose = function (ok, value) { if (callback) callback(value); };
            open(opts);
        }
    };
})();

// Route Blockly's dialogs through the Cairo dialog.
Blockly.alert = function (message, callback) {
    CairoDialog.alert({ message: message }, callback);
};
Blockly.confirm = function (message, callback) {
    CairoDialog.confirm({ message: message }, callback);
};
Blockly.prompt = function (message, defaultValue, callback) {
    CairoDialog.prompt({ message: message, defaultValue: defaultValue }, callback);
};
