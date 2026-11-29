/**
 * Cairo Coding Playground - small interface helpers
 * Make Some Stuff (makesomestuff.org)
 */
'use strict';

(function () {
    // Escape closes the "About & Help" window.
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && typeof HelpModalDisplay_ !== 'undefined' && HelpModalDisplay_) {
            toggleDisplayHelpModal();
        }
    });

    // "Coming soon" toolbar items: no action yet, and a clear hint on hover.
    var soon = document.querySelectorAll('.is-soon');
    Array.prototype.forEach.call(soon, function (btn) {
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            e.stopImmediatePropagation();
        }, true);
        btn.onmouseover = function () {
            var hint = document.getElementById('content_hoverButton');
            var name = (btn.getAttribute('title') || '').trim();
            if (hint) hint.textContent = (name ? name.charAt(0).toUpperCase() + name.slice(1) + ': ' : '') + 'coming soon';
        };
        btn.onmouseout = function () {
            var hint = document.getElementById('content_hoverButton');
            if (hint) hint.textContent = '';
        };
    });
})();
