'use strict';

// Block colours for the Cairo Robot Kit. Keep these in sync with the category
// colours in blocklyduino/toolbox/toolbox_cairo_robot_kit_v1.js
var CAIRO_COLOURS = {
    motors:  '#00968B',
    servo:   '#0B93AE',
    leds:    '#E5672C',
    sensors: '#3D7BE0',
    time:    '#7B5BD1',
    display: '#C94A87',
    serial:  '#5A6C7D',
    buzzer:  '#D99A06'
};


// 1. Tell Blockly where images are
var cairoMediaFolder = "./blocklyduino/blocks/cairo/";

// ------------------------------------------------ DC Motors ------------------------------------------------
// 2. Define the MOVE MOTOR block
Blockly.Blocks['cairo_move_motor'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Cairo Robot: Move Motor")
            // .appendField(new Blockly.FieldImage(cairoMediaFolder + "motor.png", 40, 40)) // Optional image
            .appendField(new Blockly.FieldDropdown([
                ["1", "1"],
                ["2", "2"]
            ]), "MOTOR_NUM")
            .appendField("Direction")
            .appendField(new Blockly.FieldDropdown([
                ["Forward", "1"],
                ["Backward", "2"]
            ]), "DIR")
            .appendField("Speed")
            // This replaces the external math block with an internal number box
            .appendField(new Blockly.FieldNumber(100, 0, 100), "SPEED")
            .appendField("%");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.motors); // You can pick a specific color for Cairo blocks
        this.setTooltip("Moves the specified DC motor on the Cairo Robot Kit.");
    }
};

// 3. Define the STOP MOTOR block
Blockly.Blocks['cairo_stop_motor'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Cairo Robot: Stop Motor")
            // .appendField(new Blockly.FieldImage(cairoMediaFolder + "stop_motor.png", 40, 40)) 
            .appendField(new Blockly.FieldDropdown([
                ["1", "1"],
                ["2", "2"],
                ["Both", "3"] // Added a "Both" option for convenience!
            ]), "MOTOR_NUM");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.motors);
        this.setTooltip("Stops the specified DC motor on the Cairo Robot Kit.");
    }
};

// ------------------------------------------------ SERVO Motor ------------------------------------------------
Blockly.Blocks['cairo_servo_rotate'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Servo: Port")
            .appendField(new Blockly.FieldDropdown([
                ["4", "4"]
            ]), "PORT")
            .appendField("Rotate to")
            .appendField(new Blockly.FieldNumber(180, 0, 180), "DEGREE")
            .appendField("degrees");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.servo);
    }
};

// --- ONBOARD LED ---
Blockly.Blocks['cairo_onboard_led'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Onboard LED")
            .appendField(new Blockly.FieldDropdown([
                ["ON", "HIGH"],
                ["OFF", "LOW"]
            ]), "STATE");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.leds);
    }
};

// ------------------------------------------------ LEDs Module ------------------------------------------------
Blockly.Blocks['cairo_led_module'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("LEDs Module: Port")
            .appendField(new Blockly.FieldDropdown([
                ["1", "1"],
                ["2", "2"],
                ["3", "3"],
                ["4", "4"]
            ]), "PORT")
            .appendField("Color")
            .appendField(new Blockly.FieldDropdown([
                ["Red", "RED"],
                ["Green", "GREEN"]
            ]), "COLOR")
            .appendField("State")
            .appendField(new Blockly.FieldDropdown([
                ["On", "LED_ON"],
                ["Off", "LED_OFF"]
            ]), "LED_STATE")
            .appendField("Intensity")
            // This replaces the external math block with an internal number box
            .appendField(new Blockly.FieldNumber(100, 0, 100), "BRIGHTNESS")
            .appendField("%");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.leds);
    }
};

// ------------------------------------------------ ULTRASONIC SENSOR ------------------------------------------------
Blockly.Blocks['cairo_ultrasonic_get'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Ultrasonic: Port")
            .appendField(new Blockly.FieldDropdown([
                ["1", "1"],
                ["2", "2"],
                ["3", "3"],
                ["4", "4"]
            ]), "PORT")
            .appendField("Distance in")
            .appendField(new Blockly.FieldDropdown([
                ["cm", "CM"],
                ["inch", "INCH"]
            ]), "UNIT");
        this.setOutput(true, ["Number", "int", "float", "Decimal"]);
        this.setColour(CAIRO_COLOURS.sensors);
        this.setTooltip("Distance to the nearest object. 400 cm (157.5 inches) means nothing is near.");
    }
};

// ------------------------------------------------ LDR Sensor ------------------------------------------------
Blockly.Blocks['cairo_ldr_get'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("LDR: Port")
            // No port 4: its signal pin (GPIO 38) has no analog input.
            .appendField(new Blockly.FieldDropdown([
                ["1", "1"],
                ["2", "2"],
                ["3", "3"]
            ]), "PORT")
            .appendField("Read as")
            .appendField(new Blockly.FieldDropdown([
                ["Percentage", "PERCENT"],
                ["Raw value (0 to 4095)", "LUX"]   // "LUX" is the old name, kept for saved projects
            ]), "MODE");
        this.setOutput(true, ["Number", "int", "float"]);
        this.setColour(CAIRO_COLOURS.sensors);
        this.setTooltip("Reads the light sensor (LDR): as a percentage (0 to 100), or as the sensor's raw number (0 to 4095). Plug the sensor in port 1, 2 or 3: port 4 can't measure light.");
    }
};

// ------------------------------------------------ Delay Function ------------------------------------------------
Blockly.Blocks['delay_function'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Delay")
            .appendField(new Blockly.FieldNumber(1000, 0), "milliseconds")
            .appendField("milliseconds");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.time);
    }
};

// ------------------------------------------------ Touch Display Blocks (TFT_eSPI) ------------------------------------------------
const DISPLAY_BLOCK_COLOUR = CAIRO_COLOURS.display;
// Colours are picked with mssColourField (blocks/mss/mss_blocks.js), so the blocks keep the category colour.

// 1. Background Fill with Visual Color Picker
Blockly.Blocks['set_background_fill'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Set Background Color Fill ")
            .appendField(mssColourField("#000000"), "COLOR");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Pick a color visually to fill the entire display.");
    }
};

// 2. Update Background Fill (For use inside loop())
Blockly.Blocks['update_background_fill'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Update Background Color Fill")
            .appendField(mssColourField("#000000"), "COLOR");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Updates the background fill color repeatedly inside the loop.");
    }
};

// 3. Set Display Rotation
Blockly.Blocks['display_rotation'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Set Display Rotation")
            .appendField(new Blockly.FieldDropdown([
                ["0° (Portrait)", "0"],
                ["90° (Landscape)", "1"],
                ["180° (Inverted Portrait)", "2"],
                ["270° (Inverted Landscape)", "3"]
            ]), "ROTATION");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Sets the screen orientation (0 to 3) using TFT_eSPI setRotation().");
    }
};

// 4. Set Cursor Position (X, Y)
Blockly.Blocks['set_cursor_position'] = {
    init: function() {
        this.appendValueInput("X")
            .setCheck("Number")
            .appendField("Set Display Cursor X");
        this.appendValueInput("Y")
            .setCheck("Number")
            .appendField("Y");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Sets the top-left pixel coordinates (X, Y) for upcoming text.");
    }
};

// 5. Set Text Size
Blockly.Blocks['set_text_size'] = {
    init: function() {
        this.appendValueInput("SIZE")
            .setCheck("Number")
            .appendField("Set Display Text Size");
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Sets the text scale factor (e.g., 1, 2, 3) on the display.");
    }
};

// 6. Set Display Font Family, Size & Style (FreeFonts in TFT_eSPI)
Blockly.Blocks['set_text_font'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Set Display Font")
            .appendField(new Blockly.FieldDropdown([
                ["Default (System)", "DEFAULT"],
                ["Sans Serif", "FreeSans"],
                ["Serif", "FreeSerif"],
                ["Monospace", "FreeMono"]
            ]), "FONT_FAMILY")
            .appendField("Size")
            .appendField(new Blockly.FieldDropdown([
                ["9pt", "9pt7b"],
                ["12pt", "12pt7b"],
                ["18pt", "18pt7b"],
                ["24pt", "24pt7b"]
            ]), "FONT_SIZE")
            .appendField("Style")
            .appendField(new Blockly.FieldDropdown([
                ["Regular", "REGULAR"],
                ["Bold", "BOLD"],
                ["Italic / Oblique", "ITALIC"],
                ["Bold + Italic", "BOLD_ITALIC"],
                ["Underline", "UNDERLINE"]
            ]), "FONT_STYLE");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Selects font family, point size, and style for TFT_eSPI.");
    }
};

// 7. Text Color + Optional Transparent/Solid Background Picker
Blockly.Blocks['set_text_color'] = {
    init: function() {
        this.appendDummyInput()
            .appendField("Set Display Text Color")
            .appendField(mssColourField("#FFFFFF"), "FG_COLOR")
            .appendField("Background")
            .appendField(mssColourField("#000000"), "BG_COLOR")
            .appendField("Transparent BG")
            .appendField(new Blockly.FieldCheckbox("TRUE"), "TRANSPARENT_BG");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Pick text color visually. Check 'Transparent BG' so text doesn't draw a box behind it.");
    }
};

// 8. Print Text (No New Line)
Blockly.Blocks['display_print'] = {
    init: function() {
        this.appendValueInput("TEXT")
            .setCheck(null)
            .appendField("Display Print");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Prints text or values on the display without moving to a new line.");
    }
};

// 9. Print Text with New Line
Blockly.Blocks['display_println'] = {
    init: function() {
        this.appendValueInput("TEXT")
            .setCheck(null)
            .appendField("Display Print Line");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(DISPLAY_BLOCK_COLOUR);
        this.setTooltip("Prints text or values on the display and moves the cursor down to the next line.");
    }
};

// ------------------------------------------------ Serial Monitor ------------------------------------------------
// --- Serial Monitor Function - Serial.print() ---
Blockly.Blocks['cairo_serial_print'] = {
    init: function() {
        this.appendValueInput("SERIAL_PRINT_CONTENT")
            .setCheck(null) // Allows text, numbers, or logic
            .appendField("Serial Print");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.serial); // Using a different color to distinguish from LEDs
        this.setTooltip("Displays a value in the Serial Monitor window.");
    }
};

// --- Serial Monitor Function - Serial.println() ---
Blockly.Blocks['cairo_serial_println'] = {
    init: function() {
        this.appendValueInput("SERIAL_PRINTLN_CONTENT")
            .setCheck(null) // Allows text, numbers, or logic
            .appendField("Serial Print Line");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.serial); // Using a different color to distinguish from LEDs
        this.setTooltip("Displays a value in the Serial Monitor window followed with a new line.");
    }
};

// ------------------------------------------------ BUZZER ------------------------------------------------
// The buzzer is built into the Cairo Robot board on GPIO 9 (part of the PCB, so
// learners don't choose a pin). Code is generated in arduino/addon/cairo_robot.js.

// Note names for the "play note" block. Values are MIDI note offsets inside an octave.
var CAIRO_NOTES = [
    ['C', '0'], ['C#', '1'], ['D', '2'], ['D#', '3'], ['E', '4'], ['F', '5'],
    ['F#', '6'], ['G', '7'], ['G#', '8'], ['A', '9'], ['A#', '10'], ['B', '11']
];
// Note lengths at 120 beats per minute (1 beat = 500 ms).
var CAIRO_NOTE_LENGTHS = [
    ['1 beat', '500'], ['1/2 beat', '250'], ['1/4 beat', '125'], ['2 beats', '1000'], ['4 beats', '2000']
];

Blockly.Blocks['cairo_buzzer_tone'] = {
    init: function() {
        this.appendValueInput('FREQ').setCheck('Number')
            .appendField('Buzzer: play tone');
        this.appendValueInput('DURATION').setCheck('Number')
            .appendField('Hz for');
        this.appendDummyInput().appendField('ms');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Plays a sound on the robot\'s buzzer, then waits until it ends. Higher numbers make higher sounds (try 200 to 4000 Hz).');
    }
};

Blockly.Blocks['cairo_buzzer_note'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Buzzer: play note')
            .appendField(new Blockly.FieldDropdown(CAIRO_NOTES), 'NOTE')
            .appendField('octave')
            .appendField(new Blockly.FieldDropdown([['3', '3'], ['4', '4'], ['5', '5'], ['6', '6'], ['7', '7']]), 'OCTAVE')
            .appendField('for')
            .appendField(new Blockly.FieldDropdown(CAIRO_NOTE_LENGTHS), 'LENGTH');
        this.getField('OCTAVE').setValue('5');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Plays a musical note on the robot\'s buzzer. Put several in a row to make a song. 1 beat = half a second.');
    }
};

Blockly.Blocks['cairo_buzzer_rest'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Buzzer: rest for')
            .appendField(new Blockly.FieldDropdown(CAIRO_NOTE_LENGTHS), 'LENGTH');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('A quiet pause in your song.');
    }
};

Blockly.Blocks['cairo_buzzer_start'] = {
    init: function() {
        this.appendValueInput('FREQ').setCheck('Number')
            .appendField('Buzzer: start tone');
        this.appendDummyInput().appendField('Hz');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Starts a sound that keeps playing until you use "Buzzer: stop". Your program carries on at once, so you can change the tone with a sensor.');
    }
};

Blockly.Blocks['cairo_buzzer_stop'] = {
    init: function() {
        this.appendDummyInput().appendField('Buzzer: stop');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Stops the buzzer sound.');
    }
};

Blockly.Blocks['cairo_buzzer_beep'] = {
    init: function() {
        this.appendValueInput('TIMES').setCheck('Number')
            .appendField('Buzzer: beep');
        this.appendDummyInput().appendField('times');
        this.setInputsInline(true);
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Short beeps, like a robot saying "beep beep".');
    }
};

Blockly.Blocks['cairo_buzzer_melody'] = {
    init: function() {
        this.appendDummyInput()
            .appendField('Buzzer: play sound')
            .appendField(new Blockly.FieldDropdown([
                ['Robot start', 'STARTUP'],
                ['Success', 'SUCCESS'],
                ['Oops', 'ERROR'],
                ['Siren', 'SIREN'],
                ['Twinkle Twinkle', 'TWINKLE'],
                ['Happy Birthday', 'BIRTHDAY']
            ]), 'MELODY');
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(CAIRO_COLOURS.buzzer);
        this.setTooltip('Plays a ready-made sound or song on the robot\'s buzzer.');
    }
};
