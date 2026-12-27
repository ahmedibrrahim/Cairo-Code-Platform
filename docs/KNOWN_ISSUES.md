# Known issues

Found while studying the code on 27 December 2026 (commit 9c51008). Remove an entry when it is fixed.

**Checked** means it was seen happening: the page in Chrome 159, or the generated code in the real compilers (ESP32 core 2.0.16, AVR GCC 7.3). **Read** means found by reading the code only. No real board was used.

## Fix before a public release

1. **Work is lost on reload (Checked).** Blocks are kept across a reload only by an `unload` handler (`js/init.js`). [Chrome stopped running `unload`](https://developer.chrome.com/docs/web-platform/deprecating-unload) for all pages in version 155. Even where it runs, `sessionStorage` is lost when the tab closes. Fix: save to `localStorage` on workspace changes and on `visibilitychange`, then offer to restore.
2. **Variable names with spaces or non-English letters do not compile (Checked).** `my speed` is declared as `int my speed;` but used as `my_speed`. Arabic names fail the same way, and so does a name like `loop` (used as `loop2`). `Blockly.Arduino.init` declares the raw name; it should use `variableDB_.getName(...)`.
3. **Many standard blocks do not work on any board (Checked).** See the table below.
4. **A double quote in a text block breaks the program (Checked).** `quote_` in `generators/arduino_generator.js` escapes `'` and `$` but not `"`.
5. **The Code panel's EDITING mode does nothing useful (Checked).** Verify, Upload and Save as .ino generate from the blocks again, so typed changes are ignored, and the next block change removes them.

### Standard blocks that fail

| Category | Generator throws an error | Code does not compile |
| --- | --- | --- |
| Logic | | `logic_null`, `controls_switch` (writes `switch (int i)`), `logic_ternary` when empty |
| Loops | | `controls_forEach` |
| Math | `math_round`, `math_on_list`, `math_constrain` | `math_random_int` |
| Text | `text_length`, `text_charAt`, `text_getSubstring` | `text_isEmpty`, `text_changeCase`, `text_trim`, `text_count`, `text_replace`, `text_print`, `text_prompt_ext`; `text_join` when empty or joining two plain texts; `text_append` and `text_indexOf` as they come from the toolbox (their variable is not declared) |
| Lists | `lists_getIndex`, `lists_setIndex`, `lists_getSublist`, `lists_sort`, `lists_reverse` | `lists_create_with`, `lists_repeat`, `lists_length`, `lists_isEmpty`, `lists_indexOf`, `lists_split` |
| Colour | | `colour_random`; `colour_rgb` and `colour_blend` on ESP32 boards |

When a generator throws, the Code panel stops updating, and Verify and Upload stop before they start, with no message (Read: `Code.runJob` generates the code without a `try`).

The cause is the same nearly everywhere: these generators still write JavaScript (`[]`, `var`, `.length`, `function`, `window.alert`), or were never written. `math_change` has a generator with the same fault but is not in the toolbox. The whole Lists category fails, so hiding it until it is rewritten is the quickest safe step.

All `cairo_*`, display and `mss_*` blocks compiled on their boards.

## Smaller problems

6. **User functions only use `int` (Checked).** A function that returns 2.5 is written `int twice(int x) { return 2.5; }`, so it gives 2.
7. **The Serial Monitor cannot send (Read).** The serial read blocks say it can.
8. **Declining "replace blocks?" when loading a file still adds the file's blocks (Read).** `Code.loadBlocksfromXml`.
9. **`?url=` does nothing (Read).** The download is commented out in `js/init.js`.
10. **`delay_function` starts at 0 ms (Checked)**, so a new delay block does not wait.
11. **The LDR block's "Lux" choice returns the raw 0 to 4095 reading, not lux (Read).**
12. **The LDR block offers port 4 (Read).** Its signal pin is GPIO 38, which has no analog input on the ESP32-S3, so it cannot measure light there.
13. **Duplicate ids in `index.html` (Checked):** `launchWebServer`, `papyrusConnect`, `registerToOrchestrator`, `blynkConnect`, and their `_span` ids. `getElementById` finds only the first.
14. **`papyrusConnect_span_menu` shows the wrong message (Read)**, `loadXMLfakeButton_span`, in `js/init.js`.
15. **Safari help names an old menu item (Read).** `js/cairo_agent.js` says "Open Cairo Coding Playground"; the app says "Open Offline Cairo Coding Playground".
16. **Two console errors at start (Checked)** from the old Blockly "minimalist" renderer files. The page still works.

## Files that look unused

`tools/`, `TclHTTPD/`, `debug.log`, `sync.ffs_db`, `blocklyduino/blocks/matrix_block.js` and the X-NUCLEO files. Check before deleting.
