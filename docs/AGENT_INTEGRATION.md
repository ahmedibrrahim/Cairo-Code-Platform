# Working with the Cairo Code Agent

The message formats are in `docs/API.md` in the agent repo. This page covers the browser side.

## Finding it: `js/cairo_agent.js`

- Inside the app the page's address is `cairo-app://`, but the agent is still reached over HTTP.
- `CairoAgent.find()` tries ports 47320 to 47329 (the last one that worked first) and accepts only a `/api/health` answer whose `app` is `cairo-code-agent`.
- `CairoAgent.supports('build-stream')` checks the `features` list. **Use this for every new agent ability**, with a fallback or a clear "please update the app" message.
- `CairoAgent.diagnose()` explains a failure: Safari and Brave block local connections, and Chrome may ask for permission.
- `CairoAgent.socket()` is the one shared Socket.IO connection. Its client script is loaded from the agent itself.

## Verify and Upload: `js/buttons_functions.js`

`Code.runJob('verify' | 'upload')`:

1. Takes the code typed in the Code panel (`CairoEditor.typedCode()`), or else generates it from the blocks. If a block fails, it says so and stops.
2. `Code.uploadCode` turns the board key into its `upload_arg` and stops if no board is chosen. The port is checked by the agent.
3. It then finds the agent, then `Code.streamBuild` (`POST /api/build`, live progress) or, for old agents, `Code.legacyBuild` (`POST /api/upload`).
4. `Code.progress` and `Code.output` show the result, and `Code.agentErrorText` turns errors into friendly text.
5. Sends a `verify-ok`, `upload-fail`... analytics event with the board name.

## Ports

`Code.refreshPorts` reads `/api/ports`. `Code.autoDetect` listens to the `ports` socket event, so plugging a board in updates the list and selects its board, or asks first when there are blocks in the workspace. Unplugging clears only the port.

## Serial Monitor and Plotter: `js/cairo_serial.js`

Sends `start-monitor {port, baud}`, receives `serial-data` and `monitor-state`. The agent pauses the monitor during an upload and opens it again. The plotter reads one line per reading: `temp:23.5,light:512` or `23.5 512`.

There is **no way to send** text to the board yet. The page and the agent both need it.

## Adding a feature that needs the agent

1. Add it in the agent with a new name in `features`, and test it there.
2. Use it here behind `CairoAgent.supports(...)`.
3. Release the agent, then merge this repo, then make the next agent release with the new `PLATFORM_VERSION` so the offline copy has it too.
