# Architecture

```
Learner -> blocks (Blockly) -> Arduino code (generators) -> Code panel (Ace, a view only)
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
| `js/init.js` | `Code.init`, languages, `Code.renderContent`, block restore |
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
3. On window `load`, `Code.init` sets the board from the address, the language, the workspace and the callbacks.
4. Every workspace change calls `Code.renderContent`, which generates all the code again and replaces the Code panel text.

Scripts marked `async` run in any order. A file that others need at load time must not be `async`.

## State

| Where | What |
| --- | --- |
| Address (`?board=`) | The selected board. Also `lang`, `toolboxids`, `renderer`, `theme` |
| `profile['default']` | The selected board's data, set by `Code.setBoard` |
| `#serialMenu` | The selected port |
| `localStorage` | `cairoAgentPort`, `cairoAgentSeen`, `cairoWelcomeHidden`, `cairoSerialBaud`, `cairoSerialView`, `cairoSerialChart`, `cairoSerialWindow`, `cairoForceDesktop`, `toolboxids`, `defaultToolbox` |
| `sessionStorage` | `loadOnceBlocks` (blocks across a reload), `cairoAgentRelease` (30 minute cache), `keyMap` |

Reset clears both storages. Projects are saved only when the learner saves a `.cairo` file (Blockly XML). See `KNOWN_ISSUES.md` number 1.
