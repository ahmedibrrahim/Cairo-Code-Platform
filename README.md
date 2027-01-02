<div align="center">

<img src="docs/images/banner.svg" alt="Cairo Coding Playground, by Make Some Stuff" width="100%">

<br>

### Drag blocks. Get real Arduino code. Upload it to a robot, straight from your browser.

<br>

![Boards](https://img.shields.io/badge/boards-Cairo%20Kits%20%C2%B7%20ESP32%20%C2%B7%20Arduino-00A99D?style=for-the-badge&logo=espressif&logoColor=white)
![Arduino CLI](https://img.shields.io/badge/Arduino%20CLI-compile%20%26%20upload-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![Blockly](https://img.shields.io/badge/Blockly-Zelos%20blocks-3D7BE0?style=for-the-badge)
![License](https://img.shields.io/badge/license-GPL--3.0-FF6A3D?style=for-the-badge)
![Status](https://img.shields.io/badge/status-beta-9FE3DC?style=for-the-badge)

[What's inside](#whats-inside) &nbsp;·&nbsp; [Boards](#supported-boards) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Robot blocks](#cairo-robot-kit-blocks) &nbsp;·&nbsp; [Arduino & ESP32 blocks](#arduino--esp32-blocks) &nbsp;·&nbsp; [Verify & Upload](#verify--upload) &nbsp;·&nbsp; [The redesign](#the-redesign) &nbsp;·&nbsp; [Run it](#run-it-locally) &nbsp;·&nbsp; [Credits](#credits)

</div>

<br>

<p align="center">
  <img src="docs/images/hero.png" alt="The Cairo Coding Playground: toolbox, blocks, and live Arduino code" width="100%">
</p>

<br>

## What is this?

> **Beta.** The playground works and is tested on the Cairo Robot Kit, and we are still improving it. If something goes wrong, please [report it](https://github.com/ahmedibrrahim/Cairo-Code-Platform/issues).

**Cairo Coding Playground** is the block-based programming platform by [**Make Some Stuff**](https://makesomestuff.org). It was built for the **Cairo Robot Kit V1**, our educational, car-shaped robot built around the **ESP32-S3**, and it now also programs the most popular **ESP32** and **Arduino** boards.

It's made for young learners and complete beginners. Instead of typing C++, they snap blocks together, watch the Arduino code appear next to them, and press **Upload** to bring their robot or board to life, all without installing the Arduino IDE.

> Built on top of the open-source **[BlocklyDuino v2](https://github.com/BlocklyDuino/BlocklyDuino-v2)**. This project adds a robot-specific block library, blocks for Arduino and ESP32 boards, one-click compile & upload, and a completely redesigned interface. See [Credits](#credits).

<br>

## What's inside

<table>
<tr>
<td width="33%" valign="top">

### 🧩 Blocks for every board
**19 Cairo Robot Kit blocks**, plus **45 blocks for Arduino and ESP32** boards: outputs, inputs, serial, servo, L298N motors, an 8×8 LED matrix you draw on, and popular sensors.

</td>
<td width="33%" valign="top">

### ⚡ One-click upload
**Verify** and **Upload** buttons compile the generated sketch and flash it to the robot or board through the free **[Cairo Code Agent](https://github.com/ahmedibrrahim/Cairo-Code-Agent)** desktop app, powered by the **Arduino CLI**.

</td>
<td width="33%" valign="top">

### 🎨 A new look
A fully redesigned interface: branded theme, labelled toolbar, an illustrated board picker, modern rounded blocks, a dark code panel, and friendly dialogs.

</td>
</tr>
</table>

### What we added to BlocklyDuino v2

| | BlocklyDuino v2 (upstream) | Cairo Coding Playground |
|---|---|---|
| **Target hardware** | Generic Arduino boards | Cairo Robot Kit V1, ESP32, ESP32-S3, Arduino Uno and Arduino Nano |
| **Choosing a board** | A plain list | A board picker grouped by family, with illustrations and full specs |
| **Blocks** | One shared list for every board | Each board gets its own toolbox, with pins, ranges and libraries that match it |
| **Getting code onto the board** | Copy the sketch into the Arduino IDE | **Verify** and **Upload** directly from the page |
| **Choosing a port** | Done in the Arduino IDE | **List COM Port** button, filled in by Cairo Code Agent |
| **Generated code** | Pin-level Arduino calls | Readable calls such as `Cairo.driveMotor(1, 1, 80)` on the Cairo kit, and commented, beginner-friendly code on Arduino and ESP32 |
| **Feedback** | None (the IDE handles it) | Success and error popups, a console panel, and a live serial monitor |
| **Interface** | Classic BlocklyDuino UI | Redesigned Make Some Stuff theme |

<br>

### Visitor statistics

`js/cairo_analytics.js` counts visits on **code.makesomestuff.org only** (never in the Cairo Code Agent app, Live Server or local copies) with **GoatCounter**, which uses no cookies. Dashboard: https://cairocode.goatcounter.com

Besides visits (countries, browsers, screen sizes, referring sites) it records these events: `verify-ok/<board>`, `verify-fail/<board>`, `upload-ok/<board>`, `upload-fail/<board>`, `agent-found`, `agent-missing`, `board-connected/<board>`, `serial-monitor`, `serial-plotter`, `help-open`, `download-agent`, and `load-time/<range>` (how long the playground took to open). Programs, file names and port names are never sent. The GoatCounter address is at the top of the file.

### Automatic saving

The program is saved in the browser after every change (`js/cairo_autosave.js`), so it is still there after a reload or a closed tab, with its board and any code typed in the Code panel. It stays on that computer and in that browser. To keep a project, or move it to another computer, use **Save as Cairo Code file**. **New project** and **Reset** remove the saved program.

### Loading screen

While the editor's files download (it can take several seconds on a first visit), a loading screen in the Cairo style shows a progress bar based on the files loaded so far. It fades out as soon as the blocks workspace is ready. Everything is inside `index.html` (a style tag in the head and a small script at the top of the body), so it appears before any other file arrives.

### Start-up reminder

When the online playground opens and Cairo Code Agent isn't running, a small card (`js/cairo_welcome.js`) reminds the learner to start it, with links to the steps in Help and to the download. It closes by itself when the agent starts, can be turned off with "Don't show this again", and never shows inside the Cairo Code Agent app.

### Downloading Cairo Code Agent

The "Start Cairo Code Agent" card has a **Download** button that downloads the newest installer for the learner's computer straight away (`js/cairo_download.js`). It asks GitHub's public API for the newest release (pre-releases included), so a new release shows up by itself, and guesses the computer (Windows, Mac with Apple chip or Intel, Linux .deb or AppImage); the learner can pick another one. Installers are recognised by their names (`…-win-x64.exe`, `…-mac-arm64.dmg`, `…-mac-x64.dmg`, `….deb`, `….AppImage`). If GitHub can't be reached, the button opens the releases page. The Help window and the "agent isn't running" message open the same card.

### Computers only

The playground needs a computer (Windows, macOS or Linux), because programs reach the board through a USB cable and the Cairo Code Agent app. On a phone or tablet, `js/cairo_device.js` sends the visitor to `computer.html`, a short page that explains this and lets them send the link to their computer. To see that page on a computer, open the playground with `?phone=1`. If a computer is ever mistaken for a phone, opening the playground once with `?desktop=1` fixes it for that browser.

## Supported boards

Pick a board with **List Boards**. Boards are grouped into families, and each one shows an illustration, a short description and a **Details** table (connector, voltages, microcontroller, memory, pins and more).

<p align="center">
  <img src="docs/images/boards.png" alt="The board picker, grouped into Cairo Kits, ESP32 and Arduino families" width="80%">
</p>

| Family | Board | Toolbox | Arduino CLI board ID |
|---|---|---|---|
| **Cairo Kits** | Cairo Robot Kit | Cairo Robot Kit V1 | `esp32:esp32:esp32s3:CDCOnBoot=cdc` |
| **ESP32** | ESP32-S3 (e.g. ESP32-S3-DevKitC-1) | ESP32-S3 | `esp32:esp32:esp32s3:CDCOnBoot=cdc` |
| **ESP32** | ESP32 (e.g. ESP32-DevKitC) | ESP32 | `esp32:esp32:esp32` |
| **Arduino** | Arduino Uno | Arduino | `arduino:avr:uno` |
| **Arduino** | Arduino Nano | Arduino | `arduino:avr:nano:cpu=atmega328old` |

When you switch boards, the toolbox changes to that board's blocks, and the blocks already in your workspace update their pin lists. Adding a board takes one entry in [`blocklyduino/js/boards_data.js`](blocklyduino/js/boards_data.js) plus a picture.

<br>

## How it works

A web page can't compile firmware or talk to a USB device on its own, so the platform is split into two small pieces that work together:

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#D5F1EE','primaryTextColor':'#08282B','primaryBorderColor':'#00A99D','lineColor':'#0C3A3E'}}}%%
flowchart LR
    A["🧩 <b>Blocks</b><br/>in the browser"] --> B["⚙️ <b>Code generator</b><br/>Arduino .ino sketch"]
    B -->|"Verify / Upload"| C["🖥️ <b>Cairo Code Agent</b><br/>desktop app · 127.0.0.1"]
    C --> D["🔧 <b>Arduino CLI</b><br/>compile + flash"]
    D -->|"USB"| E["🤖 <b>Your board</b><br/>Cairo Kit · ESP32 · Arduino"]
```

1. **The frontend** (this repository) is the block editor and code generator. It runs entirely in the browser.
2. **[Cairo Code Agent](https://github.com/ahmedibrrahim/Cairo-Code-Agent)** is a desktop app on the learner's computer (Windows, macOS, Linux). It bundles the **Arduino CLI** and the libraries, compiles the sketch for the selected board, and flashes it over USB. It can also run this playground offline in its own window.
3. **On the Cairo Robot Kit**, the `CairoRobot` Arduino library holds the real hardware code. Blocks only generate short, readable calls, so the library can be improved at any time without touching the blocks.
4. **On Arduino and ESP32 boards**, the blocks write plain Arduino code with a few small, commented helper functions, so learners can read exactly what their program does.

### From blocks to code

<p align="center">
  <img src="docs/images/blocks.png" alt="Robot blocks in the workspace" width="78%">
</p>

The blocks above generate this sketch, which appears live in the code panel:

```cpp
#include <CairoRobot.h>

// Ultrasonic sensor: distance to the nearest object (400 cm = nothing near)
float readDistance(int port, bool inInches) {
  float distance = Cairo.getDistance(port, inInches);
  if (distance == 0) {  // no echo: let the sensor finish, then try once more
    delay(30);
    distance = Cairo.getDistance(port, inInches);
  }
  if (distance == 0) {  // still no echo: nothing near
    distance = inInches ? 157.5 : 400;
  }
  return distance;
}

void setup() {
  Cairo.begin();
}

void loop() {
  for (int count = 0; count < 10; count++) {
    Cairo.driveMotor(1, 1, 80);
    Cairo.stopMotor(3);
  }

  if (readDistance(1, false) < 20) {
    Cairo.setOnboardLED(true);
  }
}
```

<br>

## Cairo Robot Kit blocks

All robot blocks live under **Cairo Robot Kit V1** in the toolbox. Each sub-category has its own colour, shared by its toolbox pill and its blocks, so learners can tell them apart at a glance.

| Category | Blocks | What they do |
|---|---|---|
| **DC Motors Control** | Move Motor · Stop Motor | Drive either motor forward or backward at 0–100% speed, or stop one or both |
| **Servo Motor** | Rotate to | Turn a servo on a port to an angle from 0° to 180° |
| **LEDs** | Onboard LED · LEDs Module | Switch the onboard LED, or control a module's colour, state and intensity |
| **Buzzer** | Beep · Play sound · Play note · Rest · Play tone · Start tone · Stop | Sounds, notes and ready-made tunes on the built-in buzzer (GPIO 9, fixed on the robot board) |
| **Ultrasonic Sensor** | Distance | Read the distance to an object, in cm or inches. 400 cm (157.5 inches) means nothing is near |
| **LDR Sensor** | Light level | Read the light around the robot, as a percentage or as the sensor's raw number (ports 1 to 3) |
| **Time Control** | Delay | Wait for a number of milliseconds |
| **Touch Display** | 9 blocks | Fill the background, set rotation, cursor, text size, font and colour, then print text (built on `TFT_eSPI`) |
| **Serial Communication** | Start · Print · Print line · Data available · Read text / number / character | Send and read values over USB (same blocks as the Arduino and ESP32 boards) |

The standard Blockly categories (Logic, Loops, Math, Text, Lists, Colour, Variables, Functions) are available on every board.

<br>

## Arduino & ESP32 blocks

Choose an Arduino or ESP32 board and the toolbox shows its own category (**Arduino**, **ESP32** or **ESP32-S3**) with **45 blocks** in up to 13 sub-categories.

<p align="center">
  <img src="docs/images/board-blocks.png" alt="An Arduino Uno program with servo, ultrasonic, LED matrix and buzzer blocks, and its code" width="100%">
</p>

| Category | Blocks | Arduino | ESP32 | ESP32-S3 |
|---|---|:---:|:---:|:---:|
| **Output** | Set pin · PWM · Onboard LED | ✓ | ✓ + DAC | ✓ RGB LED |
| **Input** | Digital read · Button pressed · Analog read · Map | ✓ | ✓ + voltage (mV) | ✓ + voltage (mV) |
| **Serial Communication** | Start · Print · Print line · Data available · Read text / number / character | ✓ | ✓ | ✓ |
| **Servo Motor** | Connect · Set angle · Read angle · Release | ✓ | ✓ | ✓ |
| **L298N Motor Driver** | Set up motor A/B · Drive · Stop · Robot forward / backward / left / right | ✓ | ✓ | ✓ |
| **LED Matrix** (8×8, MAX7219) | Set up · Draw · Pixel · Clear · Brightness | ✓ | ✓ | ✓ |
| **Ultrasonic Sensor** | Distance in cm (400 = nothing near) | ✓ | ✓ | ✓ |
| **Light Sensor (LDR)** | Light level % · It is dark | ✓ | ✓ | ✓ |
| **Sound Sensor (MIC)** | Sound level % · Sound detected | ✓ | ✓ | ✓ |
| **Buzzer** | Play note · Play frequency · Stop | ✓ | ✓ | ✓ |
| **Motion Sensor (PIR)** | Motion detected | ✓ | ✓ | ✓ |
| **Touch Sensor** | Touch value · Is touched | — | ✓ | ✓ |
| **Time** | Wait ms · Wait seconds · Milliseconds since start | ✓ | ✓ | ✓ |

### One block, the right code for each board

The same block writes different code depending on the board, so learners don't have to know the differences:

- **Servo:** `<Servo.h>` on Arduino, `<ESP32Servo.h>` with the standard 50 Hz setup on ESP32.
- **Analog readings:** 0–1023 on Arduino, 0–4095 on ESP32. Labels, light and sound percentages, and the map defaults all follow the board.
- **Onboard LED:** pin 13 on Arduino, GPIO 2 on ESP32, and the colour RGB LED on ESP32-S3.
- **Board-only features:** voltage in millivolts on ESP32 boards, and the DAC on the classic ESP32 only.
- **Touch:** the reading goes down when touched on ESP32 and up on ESP32-S3. The "is touched" block handles both.
- **Pins:** each dropdown lists that board's pins, ESP32 outputs hide the input-only pins, and every block starts on a sensible pin.
- **3.3 V boards:** ESP32 tooltips warn when a sensor needs care, such as the 5 V ultrasonic ECHO pin.

### Draw on the LED matrix

The **Draw** block shows the 8×8 matrix right on the block: click an LED to light it, or pick a ready-made pattern (heart, smile, arrows, check, cross). The generated code even includes a picture of your drawing, and it needs no extra library:

```cpp
const byte matrixImage_66FFFFFF7E3C1800[8] = {
  0x66,  // .##..##.
  0xFF,  // ########
  0xFF,  // ########
  0xFF,  // ########
  0x7E,  // .######.
  0x3C,  // ..####..
  0x18,  // ...##...
  0x00   // ........
};
```

<br>

## Verify & Upload

The toolbar has everything a learner needs, in the order they need it: **List Boards → List COM Port → Verify Code → Upload → Serial Monitor**.

<p align="center">
  <img src="docs/images/toolbar.png" alt="The toolbar with the selected board and port shown as chips" width="100%">
</p>

- **Verify Code** compiles the sketch and reports whether it is correct, without touching the robot.
- **Upload** compiles and flashes the program to the board.
- **Automatic board detection:** plug in a board and the playground selects its port, and for the Cairo Robot Kit, ESP32-S3 boards and original Arduinos the board too, with a small notice in the corner. If you already have blocks in the workspace and plug in a different board, it asks before it switches, because the pins are different. Unplugging clears the port and keeps the board. You can still choose a different port or board by hand at any time. It starts by itself inside the app. On the website it starts as soon as anything reaches the agent (List COM Port, Verify, Upload, the monitor), and on later visits right when the page opens.
- **List COM Port** asks Cairo Code Agent which boards are connected, so learners never need to know what `/dev/cu.usbserial-0001` means. It names each port's board or USB chip, picks the port when there's only one board, and selects (or offers) the right board for the Cairo Robot Kit and other ESP32-S3 boards. **Upload** and **Serial Monitor** do this by themselves when no port is chosen yet.
- **Live progress:** a progress bar under the code panel shows each step (finding libraries, compiling, writing to the board) with a percentage and the time so far, while the output panel fills in live. Tick **Detailed compilation** to see every compiler command.
- **Status popups** say clearly whether a step succeeded or failed.
- **Serial Monitor** streams the robot's serial output into the page in real time. Its tools sit in the bar under the code: **Text / Plotter**, the **speed** (baud rate), **Clear** and **Save** (text, or CSV from the plotter). It pauses by itself during an upload and comes back afterwards.
- **Serial Plotter** turns numbers into live graphs, with four views: **Line** (values over time, with values under the pointer), **Bars** (latest values with their lowest and highest), **Gauges** (dials) and **X-Y** (one value against another). Click a value's name to hide or show it, pause the graph, or save it as a picture. It reads the Arduino IDE plotter format: `temp:23.5,light:512` or just `23.5 512`.
- If Cairo Code Agent can't be reached, the platform explains why in plain words and how to fix it: the app isn't running (with a download button), Brave is blocking it, local access was turned off in Chrome or Edge, or Safari (which can't reach apps on the computer).

<details>
<summary><b>For developers: talking to Cairo Code Agent</b></summary>

<br>

[`js/cairo_agent.js`](js/cairo_agent.js) finds the agent: in the agent's own window it is the same address; on a website it checks ports **47320–47329** on `127.0.0.1` and remembers the one that answers.

| Call | Purpose |
|---|---|
| `GET /api/health` | Confirms it's the agent, and whether its tools are ready |
| `GET /api/list-ports` | Returns the serial ports of connected boards |
| `GET /api/ports` | The same, with each port's USB IDs, chip and recognised boards (used for board detection) |
| `POST /api/build` | Same body plus `verbose`; streams progress and output lines while it works (used when the agent supports it) |
| `POST /api/upload` | Body: `{ code, board, mode, port }`. `mode` is `"verify"` (compile only) or `"upload"` (compile and flash). `200` on success; `500` on a compile or upload failure, with a plain-language tip in the `X-Cairo-Hint` header; `409` busy; `503` still installing |
| Socket.IO `start-monitor` / `stop-monitor` | Start or stop reading a serial port (`{ port, baud }`) |
| Socket.IO `serial-data` · `monitor-state` | Serial output, and monitor start / pause / stop events |

The Socket.IO client script is loaded from the agent itself. Each board's Arduino CLI identifier is its `upload_arg` in `blocklyduino/js/boards_data.js` (see [Supported boards](#supported-boards)), and the frontend sends it to the agent as `board`. The agent only accepts the playground's public address (`https://code.makesomestuff.org`, its `ALLOWED_ORIGINS` setting), its own offline copy, and VS Code Live Server on port 5500. The full API is in the [agent's README](https://github.com/ahmedibrrahim/Cairo-Code-Agent#for-developers).

</details>

<br>

## The redesign

BlocklyDuino's interface is functional, but it was not made for young learners. We redesigned it so a first-time visitor can tell what everything does, in a look that matches the Make Some Stuff brand. **It is a visual redesign only: no block logic, generators or upload behaviour were changed.**

<table>
<tr>
<td width="50%" align="center"><b>Before</b><br><sub>BlocklyDuino v2</sub></td>
<td width="50%" align="center"><b>After</b><br><sub>Cairo Coding Playground</sub></td>
</tr>
<tr>
<!-- To change the "before" picture, replace docs/images/before.png with a screenshot of the original BlocklyDuino v2. -->
<td><img src="docs/images/before.png" alt="Before: the original BlocklyDuino interface"></td>
<td><img src="docs/images/hero.png" alt="After: the redesigned Cairo Coding Playground"></td>
</tr>
</table>

### Design highlights

- **Labelled toolbar.** Every button has a text label (translated automatically from the platform's existing language files), grouped by purpose, with the hardware workflow on the right and **Upload** as the one coral call-to-action.
- **Board and port chips.** The selected board and port appear as clear chips with a green status dot, so learners can see what is connected.
- **An illustrated board picker.** Boards are grouped by family, drawn in one illustration style, and come with a tidy Details table.
- **Rounded, friendly blocks.** The modern Zelos block renderer, the Inter typeface, and a refreshed palette with legible white text on every block colour.
- **Consistent robot colours.** Each robot sub-category shares one colour between its toolbox pill and its blocks.
- **A code panel built for reading.** A dark theme tuned to the brand palette, with a single pill that holds the switch and its label (**READ-ONLY** or **EDITING**). In EDITING, learners can type their own code: Verify, Upload, Export and Copy use it, and block changes don't replace it.
- **One identity everywhere.** Menus, modals, the settings panel, popups and the console all share the same shapes, spacing and colours, and the header carries a subtle geometric lattice inspired by Cairo's patterns.
- **Friendly dialogs.** One Cairo dialog replaces the browser's pop-ups for Reset, New project, Save and Load. Reset is shown in red and starts on **Cancel**, so a stray Enter can't wipe anything.
- **About & Help.** A Make Some Stuff page with getting-started steps, what's new, tips and credits.
- **Modern dropdowns.** Every dropdown matches the theme, and opens as a styled list in Chrome and Edge.
- **Clear "Coming soon" labels.** Features that aren't ready yet (Tools, Servers, compiler and IoT settings, more languages) stay visible but are clearly marked.
- **Self-hosted fonts.** Space Grotesk for titles, Inter for the interface, and JetBrains Mono for code, so the platform looks the same offline.

<p align="center">
  <img src="docs/images/palette.svg" alt="The Cairo Coding Playground colour palette" width="100%">
</p>

The whole look lives in **one stylesheet**, [`css/cairo-theme.css`](css/cairo-theme.css), built on design tokens (colours, radii, shadows, fonts) so that future changes such as a dark mode are small. To see the original look, remove that file's `<link>` from `index.html`.

<p align="center">
  <img src="docs/images/code-panel.png" alt="The code panel with its READ-ONLY switch" width="62%">
</p>

<br>

## Run it locally

The frontend is a static website, so any simple web server will do.

1. Clone this repository.
2. Open the folder in **VS Code** and start it with the **Live Server** extension (or serve the folder with any static server).
3. Open the page in **Chrome** or **Edge**.

Blocks and code generation work right away. To **Verify** and **Upload**, install and start **[Cairo Code Agent](https://github.com/ahmedibrrahim/Cairo-Code-Agent/releases)**. It brings the Arduino CLI, the ESP32 and Arduino board tools, and the `CairoRobot`, `TFT_eSPI`, `ESP32Servo` and `Servo` libraries. The agent accepts pages served by Live Server on `http://127.0.0.1:5500` (or `localhost:5500`).

<details>
<summary><b>Where things live in this repository</b></summary>

<br>

| Path | What it is |
|---|---|
| `css/cairo-theme.css` | The complete redesign (design tokens and styles) |
| `css/fonts/` | Self-hosted Inter, Space Grotesk and JetBrains Mono, with their licences |
| `blocklyduino/themes/cairo_theme.js` | Block colour palette and block font |
| `blocklyduino/blocks/CairoRobotKitV1/` | The 19 Cairo robot block definitions |
| `blocklyduino/toolbox/toolbox_cairo_robot_kit_v1.js` | The Cairo Robot Kit toolbox categories |
| `blocklyduino/arduino/addon/cairo_robot.js` | Arduino code generators for the robot blocks |
| `blocklyduino/blocks/mss/mss_blocks.js` | The 45 Arduino / ESP32 blocks |
| `blocklyduino/arduino/mss/mss_generators.js` | Arduino code for those blocks, per board family |
| `blocklyduino/toolbox/toolbox_mss_boards.js` | The Arduino, ESP32 and ESP32-S3 toolboxes |
| `blocklyduino/js/boards_data.js` | The boards: details, picture, toolbox and Arduino CLI identifier |
| `blocklyduino/media/boards/` | The board illustrations |
| `js/cairo_dialog.js` · `js/cairo_help.js` | The Cairo dialogs and the About & Help content |
| `js/buttons_functions.js` | Verify, upload, port list and serial monitor wiring |
| `js/cairo_autosave.js` · `js/cairo_editor.js` | Automatic saving, and the Code panel's READ-ONLY / EDITING switch |
| `js/cairo_agent.js` | Finds the Cairo Code Agent app on this computer |
| `js/cairo_serial.js` | The serial monitor tools and the plotter |
| `.github/workflows/pages.yml` | Publishes the playground to GitHub Pages (when you choose to) |
| `SECURITY.md` | How to report a security problem |
| `docs/images/` | Images used in this README |

Everything else is BlocklyDuino v2, Blockly and their dependencies.

</details>

<details>
<summary><b>Inherited from BlocklyDuino: languages, themes and accessibility</b></summary>

<br>

- **Languages:** the interface is in English for now. Arabic, Catalan, French, German, Japanese and Spanish are listed in the settings as coming soon.
- **Themes and renderers:** several block themes (including colour-blind-friendly and high-contrast options) and renderers can be chosen in the settings panel. The new Cairo palette applies to the default theme; the accessibility themes are left untouched on purpose.
- **Keyboard navigation:** press **Shift + Ctrl + K** to enter accessibility mode and move around the workspace with the keyboard.

</details>

<br>

## Roadmap

- [x] **ESP32 and Arduino boards** alongside the Cairo Robot Kit, each with its own blocks
- [x] **[Cairo Code Agent](https://github.com/ahmedibrrahim/Cairo-Code-Agent)**, a desktop app that bundles the Arduino CLI, the board cores and the libraries, so learners install one app and nothing else
- [x] **Publish the platform** at [code.makesomestuff.org](https://code.makesomestuff.org/)
- [ ] **More Cairo Kits** in the Cairo Kits family
- [ ] **More languages** (the interface is English-only for now)
- [ ] **Tools, Servers, compiler management and IoT control** (marked "Coming soon" in the app)
- [ ] **Dark mode** toggle

<br>

## Credits

This project stands on the work of many generous open-source authors. The Cairo Coding Playground is a derivative of **BlocklyDuino v2**, and we're grateful for it.

| Project | Author(s) | What it gives us |
|---|---|---|
| [**BlocklyDuino v2**](https://github.com/BlocklyDuino/BlocklyDuino-v2) | Sébastien Canet ([Libreduc](https://libreduc.cc)) | The block editor, Arduino code generators, toolbox, multi-language UI and accessibility features that this platform is built on |
| [**BlocklyDuino**](https://github.com/BlocklyDuino/BlocklyDuino) | Fred Lin ([@gasolin](https://github.com/gasolin)) | The original project that BlocklyDuino v2 rebooted |
| [**Blockly**](https://developers.google.com/blockly) | Google, Neil Fraser and contributors | The visual programming engine (Apache 2.0) |
| [**STudio4Education**](https://github.com/A-S-T-U-C-E/STudio4Education) | A-S-T-U-C-E | Inspiration and code for BlocklyDuino v2 (BSD 3-Clause) |
| [**Arduino CLI**](https://github.com/arduino/arduino-cli) | Arduino | Compiling and uploading from the command line |
| [**Arduino core for ESP32**](https://github.com/espressif/arduino-esp32) | Espressif | Programming the Cairo Robot Kit, ESP32 and ESP32-S3 with Arduino code |
| [**Servo**](https://github.com/arduino-libraries/Servo) · [**ESP32Servo**](https://github.com/madhephaestus/ESP32Servo) | Arduino · Kevin Harrington, John K. Bennett and contributors | The servo blocks on Arduino and on ESP32 boards |
| [**Ace**](https://ace.c9.io/) | Ajax.org / Cloud9 | The code editor in the code panel |
| [**Font Awesome**](https://fontawesome.com) | Fonticons | Toolbar and toolbox icons |
| [**Inter**](https://rsms.me/inter/), [**Space Grotesk**](https://fonts.google.com/specimen/Space+Grotesk), [**JetBrains Mono**](https://www.jetbrains.com/lp/mono/) | Rasmus Andersson, Florian Karsten, JetBrains | The typefaces (SIL Open Font License 1.1) |

BlocklyDuino itself was inspired by [ardublock](https://github.com/taweili/ardublock) and [modkit](http://www.modk.it/), and BlocklyDuino v2 by [Blockly@rduino](https://github.com/technologiescollege/Blockly-at-rduino), [ardublockly](https://github.com/carlosperate/ardublockly), [Blocklino](https://github.com/fontainejp/blocklino) and STudio4Education. Thank you all.

The upstream project also offers an [Electron version](https://github.com/BlocklyDuino/BlocklyDuino2Electron) with the Arduino CLI embedded, which is worth a look if you want a general-purpose Arduino setup.

<br>

## Use at your own risk

The Cairo Coding Playground and Cairo Code Agent are free beta software, provided "as is", without any warranty. Make Some Stuff is not responsible for any damage or loss that may come from using them, including damage to computers, boards, robots or other hardware, lost work or data, or injury. Children should build and power electronics with an adult, and everyone should follow the safety instructions of every part they use (batteries, motors, chargers). The full terms are in the GNU General Public License v3, sections 15 and 16.

<br>

## License

Released under the **GNU General Public License v3.0**, the same licence as BlocklyDuino v2. See [`LICENSE`](LICENSE).

- Copyright (C) 2020 Sébastien Canet and Fred Lin, for BlocklyDuino v2.
- Make Some Stuff's additions (the Cairo robot blocks, the Arduino and ESP32 blocks and their generators, the upload integration, and the redesign) are released under the same licence.
- Code from Blockly is licensed under Apache 2.0, and code from STudio4Education under BSD 3-Clause. The bundled fonts are under the SIL Open Font License 1.1 (see `css/fonts/`).

<br>

<div align="center">

**Developed with ❤️ by [Make Some Stuff](https://makesomestuff.org)**

</div>
