# Known issues

Found while studying the code on 27 December 2026 (commit 9c51008). Remove an entry when it is fixed.

**Checked** means it was seen happening: the page in Chrome 159, or the generated code in the real compilers (ESP32 core 2.0.16, AVR GCC 7.3). **Read** means found by reading the code only. No real board was used.

All standard, `cairo_*`, display and `mss_*` blocks compiled on their boards.

## Still open

1. **The Serial Monitor cannot send (Read).** The serial read blocks say it can, and the Text blocks "prompt for text / number" wait for an answer that can only come from another serial monitor. The agent needs it too (see `AGENT_INTEGRATION.md`).
2. **Changing "rendering" or "font choice" in the settings does nothing (Checked).** They submit a form, and `form-action 'none'` in the page's CSP blocks it. Adding `?renderer=` to the address by hand works.
3. **Duplicate ids in `index.html` (Checked):** `launchWebServer`, `papyrusConnect`, `registerToOrchestrator`, `blynkConnect`, and their `_span` ids. `getElementById` finds only the first.
4. **`papyrusConnect_span_menu` shows the wrong message (Read)**, `loadXMLfakeButton_span`, in `js/init.js`.
5. **The LDR block cannot give lux.** That needs the sensor module's circuit and a light meter to calibrate it. The block gives a percentage or the raw number.

## Files that look unused

`js/lib/`, `blocklyduino/blocks/blocks_colors.js`, `blocklyduino/toolbox/toolbox_blocklyduino.js`, `blocklyduino/toolbox/blocklyduino.xml`, `examples/` and the `.DS_Store` files. Check before deleting.

## Fixed for the first pilot

On 2 January 2027, seen working in Chrome. No real board was used.

| Problem | Now |
| --- | --- |
| Work was lost on reload | Saved in the browser after every change, and brought back (`js/cairo_autosave.js`) |
| EDITING mode did nothing useful | The typed code is verified, uploaded, exported and kept (`js/cairo_editor.js`) |
| While typing code, Enter could paste an unwanted suggestion | Suggestions open only with Ctrl+Space |
| Unplugging a board changed the pins in the blocks (pin 7 became 0) | The board stays selected |
| Plugging in another board changed the pins without asking | It asks when there are blocks in the workspace |
| Opening a project before choosing its board changed its pins | `.cairo` files hold their board. For older files, and when a board is changed, a message says that pins changed |
| A damaged file gave no message, and "Cancel" still added the file's blocks | The file is tried first, and Cancel changes nothing |
| Copy code copied only the lines on the screen | It copies all of them |
| A failing block stopped Verify and Upload with no message | A message says what to do |
| The browser's Back button could change the board but not the blocks | Changing the board no longer adds a history entry |
| LDR: "Lux" was the raw number, and port 4 can't measure light | The choice is called "Raw value (0 to 4095)", and port 4 is gone |
| A new delay block waited 0 ms | It starts at 1000 ms |
| Console errors at start | The comment and "minimalist" files load in order |
| The Safari help named an old menu item | It names the right one |
| `?url=` did nothing | The dead code is gone |
| Ultrasonic on Arduino and ESP32 boards: no echo gave 0, which looked like "very close" | It measures again, then gives 400 cm: "nothing near". The kit's fix is in the agent's CairoRobot library 1.1.0 |
