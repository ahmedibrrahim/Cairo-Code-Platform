# Architecture

```
Learner -> blocks (Blockly) -> Arduino code (generators) -> Code panel (Ace; the learner can edit it)
                                        |
                                        v  HTTP + Socket.IO on 127.0.0.1:47320-47329
                               Cairo Code Agent -> arduino-cli -> USB -> board
```

The same files run in two places: the website, and the app's offline window (`cairo-app://playground/`).

## Folders

| Path | What it holds |
| --- | --- |
| `index.html` | All markup, the CSP, the loading screen, script order, the Ace set-up |
| `computer.html` | What phones see instead (`js/cairo_device.js` sends them there) |
| `js/init.js` | `Code.init`, languages, `Code.generateCode`, `Code.renderContent` |
| `js/buttons_functions.js` | Toolbar actions: files, ports, board detection, verify/upload, progress, output, reset |
| `js/toolbox.js` | `Code.buildToolbox()`: which categories a board shows |
| `js/typed_variable.js` | Typed variable categories (int, float, String, bool) |
| `js/cairo_*.js` | Make Some Stuff modules, see below |
| `blocklyduino/js/boards_data.js` | `profile`: every board's pins and details |
| `blocklyduino/js/boards.js` | `Code.setBoard`, `Code.changeBoard`, `Code.setPort` |
| `blocklyduino/blocks/` | Block definitions (what a block looks like) |
| `blocklyduino/arduino/`, `generators/arduino_generator.js` | Generators (the code a block writes) |
| `blocklyduino/toolbox/` | Toolbox categories |
| `blocklyduino/msg/`, `msg/`, `@blockly/msg/` | Text: blocks and categories, page, Blockly itself |
| `css/cairo-theme.css` | The Make Some Stuff look, loaded over the older CSS |
| `@blockly/` | Blockly 3.20200924.3 (September 2020). Current Blockly docs often do not match it |

The `Cairo*` modules are independent globals:

| Module | Job |
| --- | --- |
| `cairo_autosave` | Saves the program in the browser and brings it back |
| `cairo_editor` | The Code panel: READ-ONLY or EDITING, and which code is the program |
| `cairo_agent` | Finds the agent, checks its features, holds the socket, explains connection problems |
| `cairo_serial` | Serial Monitor and Plotter |
| `cairo_dialog` | Replaces `Blockly.alert/confirm/prompt` with page dialogs |
| `cairo_welcome`, `cairo_download` | First-visit window, and the newest installer from GitHub releases |
| `cairo_help` | Help window text |
| `cairo_analytics` | GoatCounter events, only on code.makesomestuff.org |
| `cairo_device` | Phone detection (`?phone=1` and `?desktop=1` force it) |
| `cairo_ui` | Small interface behaviour |

## Start-up

1. The `<head>` scripts run (`cairo_device`, `cairo_analytics`, the loader).
2. The scripts after `</body>` load. Order matters for the ones without `async`: Blockly, `code.js` (creates `Code`), toolboxes, `init.js`, the `Cairo*` files, Ace, boards, blocks, generators.
3. On window `load`, `Code.init` sets the board (the saved program's board, or the one in the address), the language, the workspace and the callbacks, and brings back the saved program.
4. Every workspace change calls `Code.renderContent`, which generates all the code again and shows it in the Code panel, unless the learner has typed there.

Scripts marked `async` run in any order. A file that others need at load time must not be `async`.

## State

| Where | What |
| --- | --- |
| Address (`?board=`) | The selected board. Also `lang`, `toolboxids`, `renderer`, `theme` |
| `profile['default']` | The selected board's data, set by `Code.setBoard` |
| `#serialMenu` | The selected port |
| `localStorage` | `cairoProject` (the last program), `cairoAgentPort`, `cairoAgentSeen`, `cairoWelcomeHidden`, `cairoSerialBaud`, `cairoSerialView`, `cairoSerialChart`, `cairoSerialWindow`, `cairoForceDesktop`, `toolboxids`, `defaultToolbox` |
| `sessionStorage` | `cairoProject` (this tab's program), `loadOnceBlocks` (from the language menu), `cairoAgentRelease` (30 minute cache), `keyMap` |

Reset clears both storages.

`cairoProject` is `{ version, board, blocks, code }`: `blocks` is Blockly XML, and `code` is the typed code or `null`. It is saved 0.4 seconds after a change, and when the page is hidden or closed. After a reload a tab gets its own program back; a new tab gets the last one changed.

A `.cairo` file is Blockly XML with the board on its first tag: `<xml board="arduino_uno">`. Files without it still open.

**Blocks must be loaded with their own board selected.** A dropdown silently drops a pin that the selected board doesn't have. Use `Code.putBlocks`, which warns when that happens.
