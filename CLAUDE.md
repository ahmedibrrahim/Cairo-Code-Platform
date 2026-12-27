# Cairo Coding Playground: guide for Claude

Block-based programming for the Cairo Robot Kit, Arduino (Uno, Nano) and ESP32 (ESP32, ESP32-S3).
A fork of BlocklyDuino v2. Learners (often children) drag blocks, the page writes Arduino C++,
and the **Cairo Code Agent** app (repo `Cairo-Code-Agent`) compiles and uploads it over USB.

It is a static site: plain HTML, CSS and JavaScript globals. No build step, no package.json, no framework.

## Read before you change something

| You are changing | Read |
| --- | --- |
| Anything, first time | `docs/ARCHITECTURE.md` |
| A block, generated code, a toolbox category | `docs/BLOCKS.md` |
| A board, its pins, or board detection | `docs/BOARDS.md` |
| Verify, Upload, ports, Serial Monitor | `docs/AGENT_INTEGRATION.md`, and `docs/API.md` in the agent repo |
| Looks, text, dialogs, languages | `docs/UI.md` |
| Publishing | `docs/RELEASE.md` |
| Fixing a bug, or a result looks wrong | `docs/KNOWN_ISSUES.md` |

## Commands

- Run: serve this folder on port **5500** (`python3 -m http.server 5500 --bind 127.0.0.1`, or VS Code Live Server). The agent refuses other ports.
- Check every block of every board: `node docs/dev/check-blocks.js [output folder]` (needs Playwright).
- There are no automated tests. Check a change in a browser, and compile the generated sketch for each affected board.

## Rules

- **Merging to `main` publishes the website at once** (code.makesomestuff.org). Work on a branch.
- The app holds a frozen copy of this site (the tag in the agent's `PLATFORM_VERSION`), so old agents meet new pages and new agents meet old pages. Keep the agent API compatible both ways.
- Everything must work offline: no CDN files. The CSP in `index.html` also blocks new hosts.
- Never rename a block type, field or input: saved `.cairo` files depend on them.
- A new board or library needs a matching change in the agent repo.
- Ports 47320 to 47329 must match in `js/cairo_agent.js` and the agent's `src/config.js`.
- Do not edit `@blockly/`, `js/ace/` or `js/lib/`. `tools/` and `TclHTTPD/` are old and never published.
- Write text a 10-year-old can follow. User-facing fixes belong in the README when it describes that feature.

Keep these docs true: update the matching file in the same pull request as the code.
