/**
 * Cairo Coding Playground - blocks for Arduino (Uno, Nano), ESP32 and ESP32-S3
 * Make Some Stuff (makesomestuff.org)
 *
 * One set of blocks is shared by the three toolboxes. Each block looks at the
 * selected board (profile.default) to show the right pins and ranges, and the
 * code generators (blocklyduino/arduino/mss/mss_generators.js) write the right
 * code for that board (for example <Servo.h> on Arduino, <ESP32Servo.h> on ESP32).
 */
'use strict';

/* ------------------------------------------------------------------ */
/* Shared helpers                                                       */
/* ------------------------------------------------------------------ */
var MSS = {
    /** 'arduino', 'esp32' or 'esp32s3' for the board that is selected. */
    kind: function () {
        var d = (typeof profile !== 'undefined' && profile['default']) || {};
        if (d._id === 'esp32s3' || d._id === 'Cairo_Robot_Kit_ESP32S3') return 'esp32s3';
        if (d.family === 'esp32') return 'esp32';
        return 'arduino';
    },
    isEsp: function () { return MSS.kind() !== 'arduino'; },
    /** Highest value analogRead() returns: 10-bit on Arduino, 12-bit on ESP32. */
    adcMax: function () { return MSS.isEsp() ? 4095 : 1023; },

    /** Dropdown option lists, read from the selected board every time. */
    pins: function (kind) {
        return function () {
            var d = (typeof profile !== 'undefined' && profile['default']) || {};
            var list;
            if (kind === 'out') list = MSS.isEsp() ? d.dropdownPWM : d.dropdownDigital;   // ESP32: no input-only pins
            else if (kind === 'pwm') list = d.dropdownPWM;
            else if (kind === 'analog') list = d.dropdownAnalog;
            else list = d.dropdownDigital;
            return (list && list.length) ? list : [['—', '0']];
        };
    },
    touchPins: function () {
        if (MSS.kind() === 'esp32s3') {
            var l = [];
            for (var i = 1; i <= 14; i++) l.push(['GPIO ' + i, String(i)]);
            return l;
        }
        return [['T0 (GPIO 4)', '4'], ['T2 (GPIO 2)', '2'], ['T3 (GPIO 15)', '15'], ['T4 (GPIO 13)', '13'],
            ['T5 (GPIO 12)', '12'], ['T6 (GPIO 14)', '14'], ['T7 (GPIO 27)', '27'], ['T8 (GPIO 33)', '33'], ['T9 (GPIO 32)', '32']];
    },

    /** Start a block with a sensible pin for the selected board (saved projects keep their own pins). */
    preset: function (block, field, perKind) {
        var value = perKind[MSS.kind()];
        if (value === undefined) return;
        try {
            var f = block.getField(field);
            var ok = f.getOptions(true).some(function (o) { return o[1] === value; });
            if (ok) f.setValue(value);
        } catch (e) { /* keep the first option */ }
    },

    C: {
        output: '#E5672C', input: '#3D7BE0', serial: '#5A6C7D', servo: '#0B93AE', motor: '#00968B',
        matrix: '#C94A87', ultrasonic: '#2B7BB9', light: '#B7791F', sound: '#8A55D4', buzzer: '#D6457E',
        motion: '#1E9E6A', touch: '#0E6E74', time: '#7B5BD1'
    },

    ON_OFF: [['ON', 'HIGH'], ['OFF', 'LOW']],
    SERVOS: [['S1', 'S1'], ['S2', 'S2'], ['S3', 'S3'], ['S4', 'S4']],
    MOTORS: [['A', 'A'], ['B', 'B']],
    NOTES: [['C4 (Do)', '262'], ['D4 (Re)', '294'], ['E4 (Mi)', '330'], ['F4 (Fa)', '349'], ['G4 (Sol)', '392'],
        ['A4 (La)', '440'], ['B4 (Si)', '494'], ['C5 (Do)', '523'], ['D5', '587'], ['E5', '659'], ['F5', '698'],
        ['G5', '784'], ['A5', '880'], ['B5', '988'], ['C6', '1047']]
};

/** Small builder so each block below stays short and readable. */
function mssStatement(block, colour, tooltip) {
    block.setPreviousStatement(true, null);
    block.setNextStatement(true, null);
    block.setColour(colour);
    block.setTooltip(tooltip || '');
    block.setInputsInline(true);
}
function mssValue(block, colour, type, tooltip) {
    block.setOutput(true, type);
    block.setColour(colour);
    block.setTooltip(tooltip || '');
    block.setInputsInline(true);
}

/**
 * A colour field that shows a swatch to click. A plain Blockly.FieldColour
 * paints the whole block with the chosen colour in the rounded block style, so
 * the block loses its category colour, and its text can disappear.
 * Also used by the Touch Display blocks. Look: .cairoSwatch in css/cairo-theme.css.
 */
function mssColourField(hex) {
    var field = new Blockly.FieldColour(hex);
    field.getConstants = function () {
        var base = Blockly.FieldColour.prototype.getConstants.call(this);
        if (!base) return base;                        // not on the page yet
        var own = Object.create(base);
        own.FIELD_COLOUR_FULL_BLOCK = false;
        own.FIELD_COLOUR_DEFAULT_WIDTH = 40;
        own.FIELD_COLOUR_DEFAULT_HEIGHT = 26;
        return own;
    };
    field.initView = function () {
        Blockly.FieldColour.prototype.initView.call(this);
        this.borderRect_.classList.add('cairoSwatch');
    };
    return field;
}

/* ------------------------------------------------------------------ */
/* Output                                                               */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_digital_write'] = {
    init: function () {
        this.appendDummyInput().appendField('set pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN')
            .appendField('to')
            .appendField(new Blockly.FieldDropdown([['HIGH', 'HIGH'], ['LOW', 'LOW']]), 'STATE');
        mssStatement(this, MSS.C.output, 'Turns a digital pin on (HIGH) or off (LOW). Good for LEDs and relays.');
        MSS.preset(this, 'PIN', { arduino: '13', esp32: '2', esp32s3: '2' });
    }
};

Blockly.Blocks['mss_pwm_write'] = {
    init: function () {
        this.appendDummyInput().appendField('set PWM pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('pwm')), 'PIN')
            .appendField('to');
        this.appendValueInput('VALUE').setCheck('Number');
        this.appendDummyInput().appendField('(0–255)');
        mssStatement(this, MSS.C.output, 'Sets a "dimmer" level on a PWM pin: 0 = off, 255 = full. Good for LED brightness and motor speed.');
        MSS.preset(this, 'PIN', { arduino: '9', esp32: '2', esp32s3: '2' });
    }
};

Blockly.Blocks['mss_led_builtin'] = {
    init: function () {
        this.appendDummyInput().appendField('turn onboard LED')
            .appendField(new Blockly.FieldDropdown(MSS.ON_OFF), 'STATE');
        mssStatement(this, MSS.C.output, MSS.isEsp()
            ? 'Turns the LED on the board on or off (GPIO 2 on most ESP32 boards).'
            : 'Turns the LED on the board on or off (pin 13).');
    }
};

Blockly.Blocks['mss_rgb_led'] = {
    init: function () {
        this.appendDummyInput().appendField('set onboard RGB LED to')
            .appendField(mssColourField('#00a99d'), 'COLOUR')
            .appendField('on')
            .appendField(new Blockly.FieldDropdown([['GPIO 48', '48'], ['GPIO 38', '38']]), 'PIN');
        mssStatement(this, MSS.C.output, 'Lights the colour LED on the ESP32-S3 board. Most boards use GPIO 48; some newer (v1.1) boards use GPIO 38.');
    }
};

Blockly.Blocks['mss_rgb_led_off'] = {
    init: function () {
        this.appendDummyInput().appendField('turn onboard RGB LED off on')
            .appendField(new Blockly.FieldDropdown([['GPIO 48', '48'], ['GPIO 38', '38']]), 'PIN');
        mssStatement(this, MSS.C.output, 'Turns the colour LED on the ESP32-S3 board off.');
    }
};

Blockly.Blocks['mss_dac_write'] = {
    init: function () {
        this.appendDummyInput().appendField('set DAC pin')
            .appendField(new Blockly.FieldDropdown([['GPIO 25', '25'], ['GPIO 26', '26']]), 'PIN')
            .appendField('to');
        this.appendValueInput('VALUE').setCheck('Number');
        this.appendDummyInput().appendField('(0–255)');
        mssStatement(this, MSS.C.output, 'Outputs a real voltage between 0 V (0) and 3.3 V (255). Only the classic ESP32 has DAC pins.');
    }
};

/* ------------------------------------------------------------------ */
/* Input                                                                */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_digital_read'] = {
    init: function () {
        this.appendDummyInput().appendField('read digital pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('digital')), 'PIN');
        mssValue(this, MSS.C.input, null, 'Reads a digital pin: 1 (HIGH) or 0 (LOW).');
        MSS.preset(this, 'PIN', { arduino: '2', esp32: '4', esp32s3: '4' });
    }
};

Blockly.Blocks['mss_button_pressed'] = {
    init: function () {
        this.appendDummyInput().appendField('button on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('digital')), 'PIN')
            .appendField('is pressed');
        mssValue(this, MSS.C.input, 'Boolean', 'True while the button is pressed. Wire the button between the pin and GND (no resistor needed).');
        MSS.preset(this, 'PIN', { arduino: '2', esp32: '4', esp32s3: '4' });
    }
};

Blockly.Blocks['mss_analog_read'] = {
    init: function () {
        this.appendDummyInput().appendField('read analog pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('analog')), 'PIN')
            .appendField('(0–' + MSS.adcMax() + ')');
        mssValue(this, MSS.C.input, 'Number', 'Reads a voltage as a number: 0 to ' + MSS.adcMax() + '. Good for potentiometers and analog sensors.');
        MSS.preset(this, 'PIN', { arduino: 'A0', esp32: '34', esp32s3: '1' });
    }
};

Blockly.Blocks['mss_read_millivolts'] = {
    init: function () {
        this.appendDummyInput().appendField('read voltage on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('analog')), 'PIN')
            .appendField('(mV)');
        mssValue(this, MSS.C.input, 'Number', 'Reads the voltage on the pin in millivolts (1000 mV = 1 V, up to about 3300 mV).');
        MSS.preset(this, 'PIN', { esp32: '34', esp32s3: '1' });
    }
};

Blockly.Blocks['mss_map'] = {
    init: function () {
        this.appendValueInput('VALUE').setCheck('Number').appendField('map');
        this.appendValueInput('FROM_HIGH').setCheck('Number').appendField('from 0–');
        this.appendValueInput('TO_HIGH').setCheck('Number').appendField('to 0–');
        mssValue(this, MSS.C.input, 'Number', 'Converts a number from one range to another, e.g. a sensor reading (0–' + MSS.adcMax() + ') to a PWM level (0–255).');
    }
};

/* ------------------------------------------------------------------ */
/* Serial communication                                                 */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_serial_begin'] = {
    init: function () {
        this.appendDummyInput().appendField('start serial at')
            .appendField(new Blockly.FieldDropdown([['9600', '9600'], ['57600', '57600'], ['115200', '115200']]), 'BAUD')
            .appendField('baud');
        this.setFieldValue('115200', 'BAUD');
        mssStatement(this, MSS.C.serial, 'Sets the serial speed. Optional: serial blocks start at 115200 baud by themselves. The Serial Monitor must use the same speed.');
    }
};

Blockly.Blocks['mss_serial_print'] = {
    init: function () {
        this.appendValueInput('VALUE').appendField('serial print');
        mssStatement(this, MSS.C.serial, 'Sends a value to the Serial Monitor, without starting a new line.');
    }
};

Blockly.Blocks['mss_serial_println'] = {
    init: function () {
        this.appendValueInput('VALUE').appendField('serial print line');
        mssStatement(this, MSS.C.serial, 'Sends a value to the Serial Monitor, then starts a new line.');
    }
};

Blockly.Blocks['mss_serial_available'] = {
    init: function () {
        this.appendDummyInput().appendField('serial data available?');
        mssValue(this, MSS.C.serial, 'Boolean', 'True when the Serial Monitor has sent something that has not been read yet.');
    }
};

Blockly.Blocks['mss_serial_read_line'] = {
    init: function () {
        this.appendDummyInput().appendField('serial read text');
        mssValue(this, MSS.C.serial, 'String', 'Reads one line of text sent from the Serial Monitor.');
    }
};

Blockly.Blocks['mss_serial_read_number'] = {
    init: function () {
        this.appendDummyInput().appendField('serial read number');
        mssValue(this, MSS.C.serial, 'Number', 'Reads a whole number sent from the Serial Monitor.');
    }
};

Blockly.Blocks['mss_serial_read_char'] = {
    init: function () {
        this.appendDummyInput().appendField('serial read character');
        mssValue(this, MSS.C.serial, 'String', 'Reads one character sent from the Serial Monitor.');
    }
};

/* ------------------------------------------------------------------ */
/* Servo motor                                                          */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_servo_attach'] = {
    init: function () {
        this.appendDummyInput().appendField('connect servo')
            .appendField(new Blockly.FieldDropdown(MSS.SERVOS), 'SERVO')
            .appendField('to pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN');
        mssStatement(this, MSS.C.servo, 'Tells the board which pin the servo signal wire (orange or yellow) is on. Runs once at start.');
        MSS.preset(this, 'PIN', { arduino: '9', esp32: '18', esp32s3: '18' });
    }
};

Blockly.Blocks['mss_servo_write'] = {
    init: function () {
        this.appendDummyInput().appendField('set servo')
            .appendField(new Blockly.FieldDropdown(MSS.SERVOS), 'SERVO')
            .appendField('angle to');
        this.appendValueInput('ANGLE').setCheck('Number');
        this.appendDummyInput().appendField('°');
        mssStatement(this, MSS.C.servo, 'Turns the servo to an angle between 0° and 180°.');
    }
};

Blockly.Blocks['mss_servo_read'] = {
    init: function () {
        this.appendDummyInput().appendField('servo')
            .appendField(new Blockly.FieldDropdown(MSS.SERVOS), 'SERVO')
            .appendField('angle');
        mssValue(this, MSS.C.servo, 'Number', 'The last angle the servo was set to.');
    }
};

Blockly.Blocks['mss_servo_detach'] = {
    init: function () {
        this.appendDummyInput().appendField('release servo')
            .appendField(new Blockly.FieldDropdown(MSS.SERVOS), 'SERVO');
        mssStatement(this, MSS.C.servo, 'Stops sending signals, so the servo can be turned by hand.');
    }
};

/* ------------------------------------------------------------------ */
/* L298N motor driver (two DC motors)                                   */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_l298n_setup'] = {
    init: function () {
        this.appendDummyInput().appendField('L298N motor')
            .appendField(new Blockly.FieldDropdown(MSS.MOTORS), 'MOTOR')
            .appendField('speed pin (EN)')
            .appendField(new Blockly.FieldDropdown(MSS.pins('pwm')), 'EN')
            .appendField('direction pins')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'IN1')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'IN2');
        mssStatement(this, MSS.C.motor, 'Tells the board where motor A (EN A, IN1, IN2) or motor B (EN B, IN3, IN4) is wired. Remove the EN jumper so the speed pin controls speed.');
        MSS.preset(this, 'EN', { arduino: '5', esp32: '25', esp32s3: '4' });
        MSS.preset(this, 'IN1', { arduino: '7', esp32: '26', esp32s3: '5' });
        MSS.preset(this, 'IN2', { arduino: '8', esp32: '27', esp32s3: '6' });
    }
};

Blockly.Blocks['mss_l298n_drive'] = {
    init: function () {
        this.appendDummyInput().appendField('motor')
            .appendField(new Blockly.FieldDropdown(MSS.MOTORS), 'MOTOR')
            .appendField(new Blockly.FieldDropdown([['forward', '1'], ['backward', '-1']]), 'DIR')
            .appendField('at speed');
        this.appendValueInput('SPEED').setCheck('Number');
        this.appendDummyInput().appendField('%');
        mssStatement(this, MSS.C.motor, 'Spins one motor forward or backward at a speed from 0 to 100 %.');
    }
};

Blockly.Blocks['mss_l298n_stop'] = {
    init: function () {
        this.appendDummyInput().appendField('stop motor')
            .appendField(new Blockly.FieldDropdown([['A', 'A'], ['B', 'B'], ['A and B', 'AB']]), 'MOTOR');
        mssStatement(this, MSS.C.motor, 'Stops a motor.');
    }
};

Blockly.Blocks['mss_l298n_robot'] = {
    init: function () {
        this.appendDummyInput().appendField('robot')
            .appendField(new Blockly.FieldDropdown([['go forward', 'FORWARD'], ['go backward', 'BACKWARD'],
                ['turn left', 'LEFT'], ['turn right', 'RIGHT']]), 'MOVE')
            .appendField('at speed');
        this.appendValueInput('SPEED').setCheck('Number');
        this.appendDummyInput().appendField('%');
        mssStatement(this, MSS.C.motor, 'Drives a two-wheel robot: motor A is the left wheel, motor B is the right wheel.');
    }
};

/* ------------------------------------------------------------------ */
/* LED matrix (8x8, MAX7219)                                            */
/* ------------------------------------------------------------------ */
MSS.MATRIX_PATTERNS = {
    HEART: ['01100110', '11111111', '11111111', '11111111', '01111110', '00111100', '00011000', '00000000'],
    SMILE: ['00111100', '01000010', '10100101', '10000001', '10100101', '10011001', '01000010', '00111100'],
    UP: ['00011000', '00111100', '01111110', '11011011', '00011000', '00011000', '00011000', '00011000'],
    DOWN: ['00011000', '00011000', '00011000', '00011000', '11011011', '01111110', '00111100', '00011000'],
    CHECK: ['00000000', '00000001', '00000011', '10000110', '11001100', '01111000', '00110000', '00000000'],
    CROSS: ['10000001', '01000010', '00100100', '00011000', '00011000', '00100100', '01000010', '10000001'],
    ALL: ['11111111', '11111111', '11111111', '11111111', '11111111', '11111111', '11111111', '11111111'],
    CLEAR: ['00000000', '00000000', '00000000', '00000000', '00000000', '00000000', '00000000', '00000000']
};

/** One LED of the 8x8 grid: a checkbox that looks like a round LED (lit = "is-on"). */
MSS.LedField = function (value) {
    MSS.LedField.superClass_.constructor.call(this, value);
};
Blockly.utils.object.inherits(MSS.LedField, Blockly.FieldCheckbox);
MSS.LedField.prototype.initView = function () {
    MSS.LedField.superClass_.initView.call(this);
    Blockly.utils.dom.addClass(this.fieldGroup_, 'mssLed');
    this.updateLed_();
};
MSS.LedField.prototype.doValueUpdate_ = function (value) {
    MSS.LedField.superClass_.doValueUpdate_.call(this, value);
    this.updateLed_();
};
MSS.LedField.prototype.updateLed_ = function () {
    if (!this.fieldGroup_) return;
    if (this.value_) Blockly.utils.dom.addClass(this.fieldGroup_, 'is-on');
    else Blockly.utils.dom.removeClass(this.fieldGroup_, 'is-on');
};

Blockly.Blocks['mss_matrix_setup'] = {
    init: function () {
        this.appendDummyInput().appendField('LED matrix (MAX7219)  DIN')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'DIN')
            .appendField('CS')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'CS')
            .appendField('CLK')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'CLK');
        mssStatement(this, MSS.C.matrix, 'Tells the board where the LED matrix is wired. Runs once at start.');
        MSS.preset(this, 'DIN', { arduino: '12', esp32: '23', esp32s3: '11' });
        MSS.preset(this, 'CS', { arduino: '10', esp32: '5', esp32s3: '10' });
        MSS.preset(this, 'CLK', { arduino: '11', esp32: '18', esp32s3: '12' });
    }
};

Blockly.Blocks['mss_matrix_draw'] = {
    init: function () {
        var block = this;
        var patterns = new Blockly.FieldDropdown([
            ['pick a pattern…', 'PICK'], ['❤ heart', 'HEART'], ['☺ smile', 'SMILE'], ['↑ arrow up', 'UP'],
            ['↓ arrow down', 'DOWN'], ['✔ check', 'CHECK'], ['✖ cross', 'CROSS'], ['■ all on', 'ALL'], ['□ clear', 'CLEAR']
        ], function (value) {
            var rows = MSS.MATRIX_PATTERNS[value];
            if (rows) {
                for (var r = 0; r < 8; r++)
                    for (var c = 0; c < 8; c++)
                        block.setFieldValue(rows[r][c] === '1' ? 'TRUE' : 'FALSE', 'P' + r + c);
            }
            return 'PICK';            // the menu is a shortcut: it always goes back to "pick a pattern…"
        });
        this.appendDummyInput().appendField('show on LED matrix').appendField(patterns, 'PATTERN');
        for (var r = 0; r < 8; r++) {
            var row = this.appendDummyInput('ROW' + r);
            for (var c = 0; c < 8; c++) {
                row.appendField(new MSS.LedField(MSS.MATRIX_PATTERNS.SMILE[r][c] === '1' ? 'TRUE' : 'FALSE'), 'P' + r + c);
            }
        }
        this.setInputsInline(false);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(MSS.C.matrix);
        this.setTooltip('Click the dots to draw a picture (8 x 8), or pick a ready-made pattern.');
    }
};

Blockly.Blocks['mss_matrix_pixel'] = {
    init: function () {
        this.appendValueInput('X').setCheck('Number').appendField('LED matrix pixel x');
        this.appendValueInput('Y').setCheck('Number').appendField('y');
        this.appendDummyInput().appendField(new Blockly.FieldDropdown([['on', 'true'], ['off', 'false']]), 'STATE');
        mssStatement(this, MSS.C.matrix, 'Turns one LED on or off. x and y go from 0 to 7, starting at the top-left corner.');
    }
};

Blockly.Blocks['mss_matrix_clear'] = {
    init: function () {
        this.appendDummyInput().appendField('clear LED matrix');
        mssStatement(this, MSS.C.matrix, 'Turns all the LEDs off.');
    }
};

Blockly.Blocks['mss_matrix_brightness'] = {
    init: function () {
        this.appendValueInput('LEVEL').setCheck('Number').appendField('LED matrix brightness');
        this.appendDummyInput().appendField('(0–15)');
        mssStatement(this, MSS.C.matrix, 'Sets how bright the LEDs are: 0 = dim, 15 = brightest.');
    }
};

/* ------------------------------------------------------------------ */
/* Ultrasonic sensor (HC-SR04)                                          */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_ultrasonic_cm'] = {
    init: function () {
        this.appendDummyInput().appendField('ultrasonic distance (cm)  TRIG')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'TRIG')
            .appendField('ECHO')
            .appendField(new Blockly.FieldDropdown(MSS.pins('digital')), 'ECHO');
        mssValue(this, MSS.C.ultrasonic, 'Number', MSS.isEsp()
            ? 'Distance to the nearest object in cm (400 = nothing near). ESP32 pins are 3.3 V: use an HC-SR04P, or a voltage divider on ECHO.'
            : 'Distance to the nearest object in cm (400 = nothing near).');
        MSS.preset(this, 'TRIG', { arduino: '9', esp32: '5', esp32s3: '13' });
        MSS.preset(this, 'ECHO', { arduino: '10', esp32: '18', esp32s3: '14' });
    }
};

/* ------------------------------------------------------------------ */
/* Light sensor (LDR)                                                   */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_ldr_percent'] = {
    init: function () {
        this.appendDummyInput().appendField('light level on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('analog')), 'PIN')
            .appendField('(0–100 %)');
        mssValue(this, MSS.C.light, 'Number', 'How bright it is: 0 % = dark, 100 % = very bright.');
        MSS.preset(this, 'PIN', { arduino: 'A0', esp32: '34', esp32s3: '1' });
    }
};

Blockly.Blocks['mss_ldr_dark'] = {
    init: function () {
        this.appendDummyInput().appendField('it is dark on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('analog')), 'PIN')
            .appendField('(light below');
        this.appendValueInput('LEVEL').setCheck('Number');
        this.appendDummyInput().appendField('%)');
        mssValue(this, MSS.C.light, 'Boolean', 'True when the light level is below the number you choose.');
        MSS.preset(this, 'PIN', { arduino: 'A0', esp32: '34', esp32s3: '1' });
    }
};

/* ------------------------------------------------------------------ */
/* Sound sensor (microphone module)                                     */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_sound_level'] = {
    init: function () {
        this.appendDummyInput().appendField('sound level on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('analog')), 'PIN')
            .appendField('(0–100 %)');
        mssValue(this, MSS.C.sound, 'Number', 'How loud it is, measured over 50 ms: 0 % = quiet. Use the module\'s analog (A0) output.');
        MSS.preset(this, 'PIN', { arduino: 'A1', esp32: '35', esp32s3: '2' });
    }
};

Blockly.Blocks['mss_sound_detected'] = {
    init: function () {
        this.appendDummyInput().appendField('sound detected on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('digital')), 'PIN');
        mssValue(this, MSS.C.sound, 'Boolean', 'True when the sound is louder than the level set with the module\'s screw. Use the module\'s digital (D0) output.');
        MSS.preset(this, 'PIN', { arduino: '7', esp32: '4', esp32s3: '15' });
    }
};

/* ------------------------------------------------------------------ */
/* Buzzer                                                               */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_buzzer_note'] = {
    init: function () {
        this.appendDummyInput().appendField('buzzer on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN')
            .appendField('play note')
            .appendField(new Blockly.FieldDropdown(MSS.NOTES), 'NOTE')
            .appendField('for');
        this.appendValueInput('DURATION').setCheck('Number');
        this.appendDummyInput().appendField('ms');
        mssStatement(this, MSS.C.buzzer, 'Plays a musical note, then waits until it ends. Use a passive buzzer.');
        MSS.preset(this, 'PIN', { arduino: '8', esp32: '19', esp32s3: '17' });
    }
};

Blockly.Blocks['mss_buzzer_tone'] = {
    init: function () {
        this.appendDummyInput().appendField('buzzer on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN')
            .appendField('play');
        this.appendValueInput('FREQ').setCheck('Number');
        this.appendDummyInput().appendField('Hz');
        mssStatement(this, MSS.C.buzzer, 'Plays a sound at a frequency (higher number = higher pitch) until you stop it.');
        MSS.preset(this, 'PIN', { arduino: '8', esp32: '19', esp32s3: '17' });
    }
};

Blockly.Blocks['mss_buzzer_stop'] = {
    init: function () {
        this.appendDummyInput().appendField('buzzer on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('out')), 'PIN')
            .appendField('stop');
        mssStatement(this, MSS.C.buzzer, 'Stops the sound.');
        MSS.preset(this, 'PIN', { arduino: '8', esp32: '19', esp32s3: '17' });
    }
};

/* ------------------------------------------------------------------ */
/* Motion sensor (PIR)                                                  */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_pir'] = {
    init: function () {
        this.appendDummyInput().appendField('motion detected on pin')
            .appendField(new Blockly.FieldDropdown(MSS.pins('digital')), 'PIN');
        mssValue(this, MSS.C.motion, 'Boolean', 'True when the PIR sensor sees someone moving.');
        MSS.preset(this, 'PIN', { arduino: '2', esp32: '27', esp32s3: '16' });
    }
};

/* ------------------------------------------------------------------ */
/* Touch sensor (ESP32 and ESP32-S3 only)                               */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_touch_read'] = {
    init: function () {
        this.appendDummyInput().appendField('touch pin')
            .appendField(new Blockly.FieldDropdown(MSS.touchPins), 'PIN')
            .appendField('value');
        mssValue(this, MSS.C.touch, 'Number', MSS.kind() === 'esp32s3'
            ? 'Touch reading: the number goes UP when you touch the pin.'
            : 'Touch reading: the number goes DOWN when you touch the pin.');
    }
};

Blockly.Blocks['mss_touch_touched'] = {
    init: function () {
        var s3 = MSS.kind() === 'esp32s3';
        this.appendDummyInput().appendField('touch pin')
            .appendField(new Blockly.FieldDropdown(MSS.touchPins), 'PIN')
            .appendField(s3 ? 'is touched (value above' : 'is touched (value below');
        this.appendDummyInput()
            .appendField(new Blockly.FieldNumber(s3 ? 40000 : 40, 0), 'LIMIT')
            .appendField(')');
        mssValue(this, MSS.C.touch, 'Boolean', 'True while you touch the pin (or a wire / foil connected to it). Use "touch pin value" with serial print to find the best number for your setup.');
    }
};

/* ------------------------------------------------------------------ */
/* Time                                                                 */
/* ------------------------------------------------------------------ */
Blockly.Blocks['mss_wait_ms'] = {
    init: function () {
        this.appendValueInput('MS').setCheck('Number').appendField('wait');
        this.appendDummyInput().appendField('milliseconds');
        mssStatement(this, MSS.C.time, 'Pauses the program. 1000 milliseconds = 1 second.');
    }
};

Blockly.Blocks['mss_wait_s'] = {
    init: function () {
        this.appendValueInput('S').setCheck('Number').appendField('wait');
        this.appendDummyInput().appendField('seconds');
        mssStatement(this, MSS.C.time, 'Pauses the program for some seconds.');
    }
};

Blockly.Blocks['mss_millis'] = {
    init: function () {
        this.appendDummyInput().appendField('milliseconds since start');
        mssValue(this, MSS.C.time, 'Number', 'How long the board has been running, in milliseconds.');
    }
};
