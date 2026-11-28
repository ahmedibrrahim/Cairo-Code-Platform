/**
 * Cairo Coding Playground - block theme (visual only)
 * Make Some Stuff (makesomestuff.org)
 *
 * Refreshes the colour palette and the font used by the blocks in the default
 * ("classic") theme. It only changes how blocks LOOK. The other themes in the
 * settings panel (deuteranopia, tritanopia, high contrast, ...) are untouched
 * on purpose, because they exist for accessibility.
 *
 * To go back to the original block colours, remove the <script> tag for this
 * file from index.html.
 */

(function () {
    var theme = Blockly.Themes.Classic;

    // Built-in categories. Every colour keeps >= 3:1 contrast with white text.
    var PALETTE = {
        logic: '#5367D6',      // indigo
        loop: '#1E9E6A',       // green
        math: '#2B8FD9',       // sky blue
        text: '#C4700F',       // amber
        list: '#B04FB0',       // magenta
        colour: '#E0573F',     // coral red
        variable: '#D6457E',   // pink
        variable_dynamic: '#D6457E',
        procedure: '#8A55D4'   // purple
    };

    Object.keys(PALETTE).forEach(function (name) {
        theme.blockStyles[name + '_blocks'] = { colourPrimary: PALETTE[name] };
        theme.categoryStyles[name + '_category'] = { colour: PALETTE[name] };
    });

    // Font used inside blocks (the font files are loaded from css/fonts/).
    theme.setFontStyle({
        family: "'Inter Variable', 'Segoe UI', Tahoma, system-ui, sans-serif",
        weight: '600',
        size: 11
    });
})();
