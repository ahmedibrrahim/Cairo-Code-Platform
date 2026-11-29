<div align="center">

<img src="docs/images/banner.svg" alt="Cairo Coding Playground, by Make Some Stuff" width="100%">

<br>

### Drag blocks. Get real Arduino code. Upload it to a robot, straight from your browser.

<br>

![ESP32-S3](https://img.shields.io/badge/ESP32--S3-Cairo%20Robot%20Kit%20V1-00A99D?style=for-the-badge&logo=espressif&logoColor=white)
![Arduino CLI](https://img.shields.io/badge/Arduino%20CLI-compile%20%26%20upload-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![Blockly](https://img.shields.io/badge/Blockly-Zelos%20blocks-3D7BE0?style=for-the-badge)
![License](https://img.shields.io/badge/license-GPL--3.0-FF6A3D?style=for-the-badge)

[What's inside](#whats-inside) &nbsp;·&nbsp; [How it works](#how-it-works) &nbsp;·&nbsp; [Robot blocks](#cairo-robot-kit-blocks) &nbsp;·&nbsp; [Verify & Upload](#verify--upload) &nbsp;·&nbsp; [The redesign](#the-redesign) &nbsp;·&nbsp; [Run it](#run-it-locally) &nbsp;·&nbsp; [Credits](#credits)

</div>

<br>

<p align="center">
  <img src="docs/images/hero.png" alt="The Cairo Coding Playground: toolbox, blocks, and live Arduino code" width="100%">
</p>

<br>

## What is this?

**Cairo Coding Playground** is the block-based programming platform for the **Cairo Robot Kit V1**, an educational, car-shaped robot built around the **ESP32-S3** by [**Make Some Stuff**](https://makesomestuff.org).

It's made for young learners and complete beginners. Instead of typing C++, they snap blocks together, watch the Arduino code appear next to them, and press **Upload** to bring their robot to life, all without installing the Arduino IDE.

> Built on top of the open-source **[BlocklyDuino v2](https://github.com/BlocklyDuino/BlocklyDuino-v2)**. This project adds a robot-specific block library, one-click compile & upload for the ESP32-S3, and a completely redesigned interface. See [Credits](#credits).

<br>

## What's inside

<table>
<tr>
<td width="33%" valign="top">

### 🧩 Robot blocks
**19 custom blocks** in 8 categories drive the kit's motors, servo, LEDs, ultrasonic and light sensors, touch display and serial monitor, with no pin numbers to memorise.

</td>
<td width="33%" valign="top">

### ⚡ One-click upload
**Verify** and **Upload** buttons compile the generated sketch and flash it to the robot through a small local backend powered by the **Arduino CLI**.

</td>
<td width="33%" valign="top">

### 🎨 A new look
A fully redesigned interface: branded theme, labelled toolbar, modern rounded blocks, a dark code panel, and clear status for board, port and editing mode.

</td>
</tr>
</table>

### What we added to BlocklyDuino v2

| | BlocklyDuino v2 (upstream) | Cairo Coding Playground |
|---|---|---|
| **Target hardware** | Generic Arduino boards | Cairo Robot Kit V1 (ESP32-S3), with robot-specific blocks |
| **Getting code onto the board** | Copy the sketch into the Arduino IDE | **Verify** and **Upload** directly from the page |
| **Choosing a port** | Done in the Arduino IDE | **List COM Port** button, filled in by the local backend |
| **Generated code** | Pin-level Arduino calls | Readable calls such as `Cairo.driveMotor(1, 1, 80)`, backed by the `CairoRobot` library |
| **Feedback** | None (the IDE handles it) | Success and error popups, a console panel, and a live serial monitor |
| **Interface** | Classic BlocklyDuino UI | Redesigned Make Some Stuff theme |

<br>

## How it works

A web page can't compile firmware or talk to a USB device on its own, so the platform is split into two small pieces that work together:

```mermaid
%%{init: {'theme':'base','themeVariables':{'primaryColor':'#D5F1EE','primaryTextColor':'#08282B','primaryBorderColor':'#00A99D','lineColor':'#0C3A3E'}}}%%
flowchart LR
    A["🧩 <b>Blocks</b><br/>in the browser"] --> B["⚙️ <b>Code generator</b><br/>Arduino .ino sketch"]
    B -->|"Verify / Upload"| C["🖥️ <b>Local backend</b><br/>Node.js · localhost:3000"]
    C --> D["🔧 <b>Arduino CLI</b><br/>compile + flash"]
    D -->|"USB"| E["🤖 <b>Cairo Robot Kit V1</b><br/>ESP32-S3"]
```

1. **The frontend** (this repository) is the block editor and code generator. It runs entirely in the browser.
2. **The local backend** runs on the learner's computer. It receives the sketch, calls the **Arduino CLI** to compile it, and flashes the ESP32-S3 over USB.
3. **The `CairoRobot` Arduino library** holds the real hardware code. Blocks only generate short, readable calls, so the library can be improved at any time without touching the blocks.

### From blocks to code

<p align="center">
  <img src="docs/images/blocks.png" alt="Robot blocks in the workspace" width="78%">
</p>

The blocks above generate this sketch, which appears live in the code panel:

```cpp
#include <CairoRobot.h>

void setup() {
  Cairo.begin();
}

void loop() {
  for (int count = 0; count < 10; count++) {
    Cairo.driveMotor(1, 1, 80);
    Cairo.stopMotor(3);
  }

  if (Cairo.getDistance(1, false) < 20) {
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
| **Ultrasonic Sensor** | Distance | Read the distance to an object |
| **LDR Sensor** | Light level | Read the light intensity around the robot |
| **Time Control** | Delay | Wait for a number of milliseconds |
| **Touch Display** | 9 blocks | Fill the background, set rotation, cursor, text size, font and colour, then print text (built on `TFT_eSPI`) |
| **Serial Monitor** | Serial Print · Serial Print Line | Send values to the serial monitor |

The standard Blockly categories (Logic, Loops, Math, Text, Lists, Colour, Variables, Functions) and the original Arduino blocks are still there for more advanced projects.

<br>

## Verify & Upload

The toolbar has everything a learner needs, in the order they need it: **List Boards → List COM Port → Verify Code → Upload → Serial Monitor**.

<p align="center">
  <img src="docs/images/toolbar.png" alt="The toolbar with the selected board and port shown as chips" width="100%">
</p>

- **Verify Code** compiles the sketch and reports whether it is correct, without touching the robot.
- **Upload** compiles and flashes the program to the board.
- **List COM Port** asks the backend which boards are connected, so learners never need to know what `/dev/cu.usbserial-0001` means.
- **Status popups** say clearly whether a step succeeded or failed, and the console panel shows the output.
- **Serial Monitor** streams the robot's serial output into the page in real time, with Start and Stop.
- If the backend isn't running, the platform says so in plain language instead of failing silently.

<details>
<summary><b>For developers: the backend contract</b></summary>

<br>

The frontend talks to the local backend on `http://localhost:3000`:

| Call | Purpose |
|---|---|
| `GET /list-ports` | Returns the serial ports of connected boards |
| `POST /upload` | Body: `{ code, board, mode, port }`. `mode` is `"verify"` (compile only) or `"upload"` (compile and flash). Responds `200` on success, `500` on a compile or upload failure |
| Socket.IO `start-monitor` / `stop-monitor` | Start or stop reading a serial port (`{ port }`) |
| Socket.IO `serial-data` | Server-to-page stream of serial output |

Board profiles are mapped to Arduino CLI board identifiers in `js/buttons_functions.js`. The Cairo Robot Kit uses `esp32:esp32:esp32s3:CDCOnBoot=cdc`.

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
<td><img src="docs/images/before.png" alt="Before: the original BlocklyDuino interface"></td>
<td><img src="docs/images/hero.png" alt="After: the redesigned Cairo Coding Playground"></td>
</tr>
</table>

### Design highlights

- **Labelled toolbar.** Every button has a text label (translated automatically from the platform's existing language files), grouped by purpose, with the hardware workflow on the right and **Upload** as the one coral call-to-action.
- **Board and port chips.** The selected board and port appear as clear chips with a green status dot, so learners can see what is connected.
- **Rounded, friendly blocks.** The modern Zelos block renderer, the Inter typeface, and a refreshed palette with legible white text on every block colour.
- **Consistent robot colours.** Each robot sub-category shares one colour between its toolbox pill and its blocks.
- **A code panel built for reading.** A dark theme tuned to the brand palette, with a single pill that holds the switch and its label (**READ-ONLY** or **EDITING**), so the control and its meaning can never drift apart.
- **One identity everywhere.** Menus, modals, the settings panel, popups and the console all share the same shapes, spacing and colours, and the header carries a subtle geometric lattice inspired by Cairo's patterns.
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

Blocks and code generation work right away. To **Verify** and **Upload**, you also need:

- The Cairo **local backend** running on `localhost:3000` (`node server.js`).
- The **Arduino CLI** with the ESP32 core installed (`arduino-cli core install esp32:esp32`).
- The **`CairoRobot`** Arduino library available to the compiler, because the generated sketch includes `<CairoRobot.h>`.

<details>
<summary><b>Where things live in this repository</b></summary>

<br>

| Path | What it is |
|---|---|
| `css/cairo-theme.css` | The complete redesign (design tokens and styles) |
| `css/fonts/` | Self-hosted Inter, Space Grotesk and JetBrains Mono, with their licences |
| `blocklyduino/themes/cairo_theme.js` | Block colour palette and block font |
| `blocklyduino/blocks/CairoRobotKitV1/` | The 19 Cairo robot block definitions |
| `blocklyduino/toolbox/toolbox_cairo_robot_kit_v1.json` | The Cairo Robot Kit toolbox categories |
| `blocklyduino/arduino/addon/cairo_robot.js` | Arduino code generators for the robot blocks |
| `js/buttons_functions.js` | Verify, upload, port list and serial monitor wiring |
| `docs/images/` | Images used in this README |

Everything else is BlocklyDuino v2, Blockly and their dependencies.

</details>

<details>
<summary><b>Inherited from BlocklyDuino: languages, themes and accessibility</b></summary>

<br>

- **Languages:** the interface is available in Arabic, Catalan, English, French, German, Japanese and Spanish. The Cairo robot block labels are currently English only.
- **Themes and renderers:** several block themes (including colour-blind-friendly and high-contrast options) and renderers can be chosen in the settings panel. The new Cairo palette applies to the default theme; the accessibility themes are left untouched on purpose.
- **Keyboard navigation:** press **Shift + Ctrl + K** to enter accessibility mode and move around the workspace with the keyboard.

</details>

<br>

## Roadmap

- [ ] **Desktop app** that bundles the backend, the Arduino CLI and the ESP32 core, so learners install one app and nothing else
- [ ] **Publish the platform** on [makesomestuff.org](https://makesomestuff.org)
- [ ] **Dark mode** toggle
- [ ] **Generic ESP32** board support alongside the ESP32-S3 Cairo Robot Kit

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
| [**Ace**](https://ace.c9.io/) | Ajax.org / Cloud9 | The code editor in the code panel |
| [**Font Awesome**](https://fontawesome.com) | Fonticons | Toolbar and toolbox icons |
| [**Inter**](https://rsms.me/inter/), [**Space Grotesk**](https://fonts.google.com/specimen/Space+Grotesk), [**JetBrains Mono**](https://www.jetbrains.com/lp/mono/) | Rasmus Andersson, Florian Karsten, JetBrains | The typefaces (SIL Open Font License 1.1) |

BlocklyDuino itself was inspired by [ardublock](https://github.com/taweili/ardublock) and [modkit](http://www.modk.it/), and BlocklyDuino v2 by [Blockly@rduino](https://github.com/technologiescollege/Blockly-at-rduino), [ardublockly](https://github.com/carlosperate/ardublockly), [Blocklino](https://github.com/fontainejp/blocklino) and STudio4Education. Thank you all.

The upstream project also offers an [Electron version](https://github.com/BlocklyDuino/BlocklyDuino2Electron) with the Arduino CLI embedded, which is worth a look if you want a general-purpose Arduino setup.

<br>

## License

Released under the **GNU General Public License v3.0**, the same licence as BlocklyDuino v2. See [`LICENSE`](LICENSE).

- Copyright (C) 2020 Sébastien Canet and Fred Lin, for BlocklyDuino v2.
- Make Some Stuff's additions (the Cairo robot blocks and generators, the upload integration, and the redesign) are released under the same licence.
- Code from Blockly is licensed under Apache 2.0, and code from STudio4Education under BSD 3-Clause. The bundled fonts are under the SIL Open Font License 1.1 (see `css/fonts/`).

<br>

<div align="center">

**Developed with ❤️ by [Make Some Stuff](https://makesomestuff.org)**

</div>
