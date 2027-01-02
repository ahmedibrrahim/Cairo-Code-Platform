# Blocks and generated code

A block needs three parts with the same type name:

1. **Definition**, `Blockly.Blocks['name']`: labels, fields, inputs, colour, tooltip.
2. **Generator**, `Blockly.Arduino['name']`: returns the code.
3. **Toolbox entry**, so learners can find it.

| Family | Definition | Generator | Toolbox | Boards |
| --- | --- | --- | --- | --- |
| `cairo_*`, display, `delay_function` | `blocklyduino/blocks/CairoRobotKitV1/cairoRobotBlocks.js` | `blocklyduino/arduino/addon/cairo_robot.js` | `toolbox_cairo_robot_kit_v1.js` | Cairo kit |
| `mss_*` | `blocklyduino/blocks/mss/mss_blocks.js` | `blocklyduino/arduino/mss/mss_generators.js` | `toolbox_mss_boards.js` | Uno, Nano, ESP32, ESP32-S3. Serial blocks also in the kit |
| Logic, Loops, Math, Text, Lists, Colour, Functions | `@blockly/` and `blocklyduino/blocks/blockly/` | `blocklyduino/arduino/blockly/*.js` | `toolbox_standard.js` | All |
| `vars_get_*`, `vars_set_*` | `blocklyduino/blocks/typed_variable.js` | `blocklyduino/arduino/typed_variable.js` | `js/typed_variable.js` | All |

The grove, relay, ds18b20 and servo files load, but their categories are switched off in `js/toolbox.js`.

## What a generator returns

- Statement block: a string that ends in `\n`.
- Value block: `[code, order]`, for example `['analogRead(4)', Blockly.Arduino.ORDER_ATOMIC]`. Use `ORDER_ATOMIC` for calls and brackets. A wrong order gives missing brackets. An undefined one throws "Expecting valid order".

Everything the learner drops becomes `loop()`. Code for other places goes in these objects. The key makes it appear once, however many blocks add it:

| Object | Printed |
| --- | --- |
| `Blockly.Arduino.includes_` | 1. `#include` lines |
| `Blockly.Arduino.definitions_` | 2. Globals and helper functions (the learner's variables are the key `variables`) |
| `Blockly.Arduino.variables_` | 3. More globals |
| `Blockly.Arduino.codeFunctions_` | 4. Helper functions |
| `Blockly.Arduino.userFunctions_` | 5. Functions made with blocks |
| `Blockly.Arduino.setups_` | 6. Lines in `setup()`; the key `userSetupCode` comes last |

Shared keys: `cairo_lib` (include) and `cairo_init` (`Cairo.begin();`) for kit blocks. Use `MSSGen.serial()` for `Serial.begin(115200)`, `MSSGen.pinMode(pin, mode)` for pins and `ensureTftSetup()` for the display.

## Loop variables

C++ needs a type for every variable. `Blockly.Arduino.loops.typeOf(block)` in `blocklyduino/arduino/blockly/loops.js` works it out from the plugged-in block: `int`, `long` (an Uno `int` stops at 32767), `float`, `bool` or `String`. A new value block that gives a `float` or a `long` must be added to `BLOCK_TYPES` there, or loops will keep its value in an `int`.

A loop counter without a type (the default `i`) exists only inside its loop. A learner's own typed variable is used directly when its type can hold the values.

## One block, several boards

`mss_*` blocks ask which board is selected:

- `MSS.kind()` is `'arduino'`, `'esp32'` or `'esp32s3'` (the kit counts as `esp32s3`). `MSS.isEsp()` is true for both ESP32 kinds.
- `MSS.pins('digital' | 'out' | 'pwm' | 'analog')` fills a pin list from the board's profile. Use `'out'` for outputs, so ESP32 input-only pins are left out.
- `MSS.preset(block, 'PIN', { arduino: '9', esp32: '18', esp32s3: '18' })` picks a sensible first pin.
- `MSS.adcMax()` is 1023 or 4095.

Changing board saves the workspace to XML and loads it again, so pin lists are rebuilt.

## Example

```js
// mss_blocks.js
Blockly.Blocks['mss_relay'] = {
    init: function () {
        this.appendDummyInput().appendField('relay on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN')
            .appendField(new Blockly.FieldDropdown(MSS.ON_OFF), 'STATE');
        mssStatement(this, MSS.C.output, 'Turns a relay on or off.');
        MSS.preset(this, 'PIN', { arduino: '7', esp32: '26', esp32s3: '5' });
    }
};
// mss_generators.js
Blockly.Arduino['mss_relay'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'OUTPUT');
    return 'digitalWrite(' + pin + ', ' + block.getFieldValue('STATE') + ');\n';
};
// toolbox_mss_boards.js, in each board's list
{ "kind": "block", "type": "mss_relay" }
```

For an input with a ready-made value, use `blockxml` with a `<shadow>` block, as `mss_pwm_write` does.

## Checklist for a new block

1. Definition, generator and toolbox entry, in every board toolbox where it makes sense.
2. New file? Add its `<script>` in `index.html`, definitions before generators.
3. Colour: use `MSS.C` or `CAIRO_COLOURS`, and the same colour on the toolbox category.
4. New Arduino library? Add it to `libraries/` in the agent repo. An agent already installed does not have it, so the block only works after an agent release.
5. Give every empty input a fallback that is valid C++ (`'0'`, `'""'`).
6. Generate **and compile** it for each board, on its own and inside another block. Generated JavaScript syntax looks fine in the Code panel and fails only in the compiler.

`js/toolbox.js` picks categories by `toolboxitemid`. A new top-level category must be pushed there and named in a board's `toolbox`.

## Compiling generated code without a board

With the agent installed, press **Verify**. Without it (for example in a cloud session), run `check-blocks.js` with an output folder and pass the sketches to `arduino-cli compile`, or directly to the cores' own compilers. Use the versions in the agent's `src/config.js`: the pinned ESP32 core 2.0.16 differs from the 3.x that most examples on the web use (for example `ledcSetup`/`ledcAttachPin` against `ledcAttach`).
