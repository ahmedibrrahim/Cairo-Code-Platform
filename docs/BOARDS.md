# Boards

| Key (`?board=`) | Toolbox id | Board ID sent to the agent (`upload_arg`) |
| --- | --- | --- |
| `Cairo_Robot_Kit_ESP32S3` | `CairoRobotCategoryItems` | `esp32:esp32:esp32s3:CDCOnBoot=cdc` |
| `esp32s3` | `MSS_ESP32S3` | `esp32:esp32:esp32s3:CDCOnBoot=cdc` (same as the kit) |
| `esp32` | `MSS_ESP32` | `esp32:esp32:esp32` |
| `arduino_uno` | `MSS_ARDUINO` | `arduino:avr:uno` |
| `arduino_nano` | `MSS_ARDUINO` | `arduino:avr:nano:cpu=atmega328old` (old bootloader, most clones) |

With no board chosen (`none`), the Cairo kit blocks are shown. `none` has no pins, so once a board is chosen it is never cleared, except by Reset.

A profile in `blocklyduino/js/boards_data.js` holds the details panel (`details`, empty values are hidden), `family` (`cairo`, `esp32`, `arduino`), `toolbox`, `upload_arg`, and the pin lists that blocks read (`dropdownDigital`, `dropdownPWM`, `dropdownAnalog`, each `[label, value]`).

## Add a board

This repo:

1. Copy a profile in `boards_data.js`. The key and `_id` must be the same.
2. Add an `<option>` to **both** `#boardMenu` and `#boardDescriptionSelector` in `index.html`.
3. Add a picture in `blocklyduino/media/boards/`.
4. Reuse a toolbox id or make one (see `BLOCKS.md`). For a new chip, extend `MSS.kind()` and check every `mss_*` generator.
5. If it can be recognised by USB, extend `Code.detectBoard` in `js/buttons_functions.js`.

Agent repo: add the board ID to `BOARDS` in `src/config.js`, and the core to `TOOLCHAIN` if it is new. **Release the agent first.** Until learners update, an older agent answers `Unknown board` (400).

## Cairo Robot Kit wiring

The source of truth is `libraries/CairoRobot/CairoRobot.cpp` in the agent repo.

| Part | GPIO |
| --- | --- |
| Port 1 / 2 / 3 / 4 (signal, second) | 4, 5 / 15, 17 / 6, 7 / 38, 42 |
| Motor 1 (left): IN1, IN2, enable | 8, 16, 18 |
| Motor 2 (right): IN1, IN2, enable | 39, 41, 40 |
| Onboard LED | 2 |
| Buzzer | 9 (set in `cairo_robot.js`, not in the library) |
| Display (ILI9486, SPI) | MISO 13, MOSI 21, SCLK 11, CS 12, DC 47, RST 14, touch CS 10 |

Port 4 has no analog input: on the ESP32-S3, `analogRead` works on GPIO 1 to 20. So the LDR block offers ports 1 to 3.

## Detection

The agent reports each USB port with possible boards. `Code.detectBoard` and `Code.suggestBoard` turn that into a suggestion, and `Code.autoDetect` reacts to plugging in. The kit and a plain ESP32-S3 look the same over native USB, so the kit is suggested.
