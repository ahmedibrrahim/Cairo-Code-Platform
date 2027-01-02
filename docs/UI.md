# Interface, theme and languages

## Look

- `css/cairo-theme.css` holds the design. Colours, spacing and radii are variables in `:root`: use them instead of new values. It loads after `UI.css` and the BlocklyDuino CSS, and overrides them.
- `blocklyduino/themes/cairo_theme.js` sets the Blockly theme. The page uses the `zelos` (rounded) renderer.
- A category's colour is in its toolbox file, and its blocks' colour is in `CAIRO_COLOURS` or `MSS.C`. Keep them the same.
- Icons are Font Awesome classes from the local `css/webfonts`. Fonts are local too.

## Talking to learners

- `Code.notify(kind, title, text)` shows a small message. `CairoDialog.confirm/alert/prompt` asks a question. Never use the browser's own `alert` or `confirm`.
- Say what happened and what to do next, in short words. No error codes on their own.

## The Code panel

`js/cairo_editor.js` owns the text. Never call `editor.setValue` somewhere else.

- **READ-ONLY** shows the code of the blocks.
- **EDITING** lets the learner type. After the first typed change, that text is the program: Verify, Upload, Export Code and Copy use it, and block changes leave it alone. Switching back asks first.
- A `.cairo` file holds only blocks, so saving one reminds the learner to export the typed code.

## Text and languages

- Page text is the `MSG` object in `msg/UI_<lang>.js`. `Code.initLanguage` in `js/init.js` copies each key into the element with the same id.
- Category names are in `blocklyduino/msg/categories_<lang>.js` (used as `%{BKY_...}`), standard block text in `@blockly/msg/`.
- **Only English is switched on** (`Code.AVAILABLE_LANGUAGES = ['en']`). Files exist for ar, ca, de, es, fr and ja, from BlocklyDuino.

To switch on Arabic, all of this is needed:

1. Add `'ar'` to `Code.AVAILABLE_LANGUAGES`, and check the right-to-left layout.
2. Add the missing keys: `boardModal_features` in `UI_ar.js`; `CAT_CAIRO_BOARD` and `CAT_DC_MOTORS_CONTROL` in `categories_ar.js`.
3. Move the fixed English text into messages: every `cairo_*` and `mss_*` block, their category names, and the `js/cairo_*.js` windows.

Arabic variable names already compile, but the Code panel shows them as letter codes (`_D8_B3...`).

## Phones

`js/cairo_device.js` sends phones to `computer.html`. Test with `?phone=1` and `?desktop=1`.
