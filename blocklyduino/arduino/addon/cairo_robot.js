'use strict';

goog.provide('Blockly.Arduino.cairo_robot');

goog.require('Blockly.Arduino');

// ------------------------------------------------ Color Picker Conversion - TFT_eSPI & Touch Display ------------------------------------------------
// Converts a Blockly colour field value like "#FF0000" into 16-bit RGB565 for TFT_eSPI
function hexToRgb565(hexValue) {
    // Strip leading '#' or quotes if passed as a string literal
    let clean = String(hexValue || '#000000').replace(/['"#]/g, '').trim();
    if (clean.length !== 6) {
        clean = '000000';
    }
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);

    // Pack into 5-bit Red, 6-bit Green, 5-bit Blue (RGB565)
    const rgb565 = ((r & 0xF8) << 8) | ((g & 0xFC) << 3) | (b >> 3);
    return '0x' + rgb565.toString(16).toUpperCase().padStart(4, '0');
}

// ------------------------------------------------ Touch Display ------------------------------------------------
// Adding the mandatory setup lines for the TFT display.
function ensureTftSetup() {
    // Include TFT_eSPI library once
    Blockly.Arduino.definitions_['include_tft_espi'] = '#include <TFT_eSPI.h>';

    // Declare tft object once (or swap to your CairoRobot display reference if wrapped there)
    Blockly.Arduino.definitions_['var_tft_display'] = 'TFT_eSPI tft = TFT_eSPI();';

    // Initialize display once in setup()
    Blockly.Arduino.setups_['setup_tft_display'] = 'tft.init();';
}

// 1. Set Display Background Color (Runs once in setup())
Blockly.Arduino['set_background_fill'] = function(block) {
    ensureTftSetup();
    const hexColor = block.getFieldValue('COLOR');
    const rgb565 = hexToRgb565(hexColor);

    // Run once at startup inside setup()
    Blockly.Arduino.setups_['set_background_fill'] = 'tft.fillScreen(' + rgb565 + ');';

    // Return empty string so nothing is placed inside loop()
    return '';
};

// 2. Update Background Fill (Runs inside loop())
Blockly.Arduino['update_background_fill'] = function(block) {
    ensureTftSetup();
    const hexColor = block.getFieldValue('COLOR');
    const rgb565 = hexToRgb565(hexColor);

    return 'tft.fillScreen(' + rgb565 + ');\n';
};

// 2. Set Display text color
Blockly.Arduino['set_text_color'] = function(block) {
    ensureTftSetup();
    const fgHex = block.getFieldValue('FG_COLOR');
    const bgHex = block.getFieldValue('BG_COLOR');
    const transparentBg = block.getFieldValue('TRANSPARENT_BG') === 'TRUE';

    const fg565 = hexToRgb565(fgHex);
    const bg565 = hexToRgb565(bgHex);

    if (transparentBg) {
        // In TFT_eSPI, passing the same color for fg and bg (or single arg) keeps background transparent
        return 'tft.setTextColor(' + fg565 + ', ' + fg565 + ');\n';
    }
    return 'tft.setTextColor(' + fg565 + ', ' + bg565 + ');\n';
};

// 3. Set Display Rotation
Blockly.Arduino['display_rotation'] = function(block) {
    ensureTftSetup();
    const rotation = block.getFieldValue('ROTATION') || '0';
    return 'tft.setRotation(' + rotation + ');\n';
};

// 4. Set Cursor Position (X, Y)
Blockly.Arduino['set_cursor_position'] = function(block) {
    ensureTftSetup();
    const x = Blockly.Arduino.valueToCode(block, 'X', Blockly.Arduino.ORDER_ATOMIC) || '0';
    const y = Blockly.Arduino.valueToCode(block, 'Y', Blockly.Arduino.ORDER_ATOMIC) || '0';
    return 'tft.setCursor(' + x + ', ' + y + ');\n';
};

// 5. Set Text Size
Blockly.Arduino['set_text_size'] = function(block) {
    ensureTftSetup();
    const size = Blockly.Arduino.valueToCode(block, 'SIZE', Blockly.Arduino.ORDER_ATOMIC) || '1';
    return 'tft.setTextSize(' + size + ');\n';
};

// Helper: Resolve valid TFT_eSPI FreeFont symbol for family + size + style
function resolveFreeFontSymbol(family, size, style) {
    // Standard GFX FreeFont naming:
    // Sans & Mono use "Oblique" for slanted text; Serif uses "Italic"
    if (family === 'FreeSerif') {
        if (style === 'BOLD') return `FreeSerifBold${size}`;
        if (style === 'ITALIC') return `FreeSerifItalic${size}`;
        if (style === 'BOLD_ITALIC') return `FreeSerifBoldItalic${size}`;
        return `FreeSerif${size}`;
    }

    // FreeSans and FreeMono
    if (style === 'BOLD') return `${family}Bold${size}`;
    if (style === 'ITALIC') return `${family}Oblique${size}`;
    if (style === 'BOLD_ITALIC') return `${family}BoldOblique${size}`;
    return `${family}${size}`;
}

// 6. Set Display Font Family, Size & Style
Blockly.Arduino['set_text_font'] = function(block) {
    ensureTftSetup();
    const fontFamily = block.getFieldValue('FONT_FAMILY') || 'DEFAULT';
    const fontSize = block.getFieldValue('FONT_SIZE') || '12pt7b';
    const fontStyle = block.getFieldValue('FONT_STYLE') || 'REGULAR';

    if (fontFamily === 'DEFAULT') {
        return 'tft.setTextFont(1);\n';
    }

    // For UNDERLINE, use regular FreeFont (or draw a line manually after printing)
    const effectiveStyle = fontStyle === 'UNDERLINE' ? 'REGULAR' : fontStyle;
    const freeFontSymbol = resolveFreeFontSymbol(fontFamily, fontSize, effectiveStyle);

    let code = `tft.setFreeFont(&${freeFontSymbol});\n`;
    if (fontStyle === 'UNDERLINE') {
        code += `// Note: TFT_eSPI has no native underline flag; draw a line below text with tft.drawFastHLine(x, y + 4, width, color);\n`;
    }
    return code;
};

// 7. Print Text (No New Line)
Blockly.Arduino['display_print'] = function(block) {
    ensureTftSetup();
    const text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
    return 'tft.print(' + text + ');\n';
};

// 8. Print Text with New Line
Blockly.Arduino['display_println'] = function(block) {
    ensureTftSetup();
    const text = Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ATOMIC) || '""';
    return 'tft.println(' + text + ');\n';
};

// ------------------------------------------------ DC Motors ------------------------------------------------
// This function runs when the "Move Motor" block is used in the workspace
Blockly.Arduino['cairo_move_motor'] = function(block) {
    var motorNum = block.getFieldValue('MOTOR_NUM');
    var direction = block.getFieldValue('DIR');

    // valueToCode collects the code from the "SPEED" input (the shadow block)
    var speed = block.getFieldValue('SPEED') || '100';

    // 1. Add the #include to the includes_ bucket (only once)
    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';

    // 2. Add Cairo.begin() to the setups_ bucket (only once)
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    // 3. Construct the C++ function call for your library
    var code = 'Cairo.driveMotor(' + motorNum + ', ' + direction + ', ' + speed + ');\n';

    return code;
};

// This function handles the "Stop Motor" block
Blockly.Arduino['cairo_stop_motor'] = function(block) {
    var motorNum = block.getFieldValue('MOTOR_NUM');

    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    var code = 'Cairo.stopMotor(' + motorNum + ');\n';
    return code;
};

// ------------------------------------------------ Servo Motor ------------------------------------------------
// This function handles the "Servo Move" block
Blockly.Arduino['cairo_servo_rotate'] = function(block) {
    var port = block.getFieldValue('PORT');
    var degree = block.getFieldValue('DEGREE');
    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';
    return 'Cairo.rotateServo(' + port + ', ' + degree + ');\n';
};

// ------------------------------------------------ LEDs ------------------------------------------------
// This function handles the "onboard LED" control block
Blockly.Arduino['cairo_onboard_led'] = function(block) {
    var state = block.getFieldValue('STATE');
    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';
    return 'Cairo.setOnboardLED(' + (state == 'HIGH' ? 'true' : 'false') + ');\n';
};

// This function handles the "LEDs Module" control block
Blockly.Arduino['cairo_led_module'] = function(block) {
    var port = block.getFieldValue('PORT');
    var color = block.getFieldValue('COLOR'); // RED or GREEN from dropdown
    var LED_state = block.getFieldValue('LED_STATE'); // Either LED is ON or OFF.
    // Use getFieldValue because it's now an internal input box
    var intensity = block.getFieldValue('BRIGHTNESS') || '100';
    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';
    // Generates: Cairo.controlLEDsModule(1, "RED", 100);
    return 'Cairo.controlLEDsModule(' + port + ', "' + color + '", ' + '"' + LED_state + '", ' + intensity + ');\n';
};

// ------------------------------------------------ Ultrasonic Sensor ------------------------------------------------
// This function reads the distance from the ultrasonic sensor control block
Blockly.Arduino['cairo_ultrasonic_get'] = function(block) {
    var port = block.getFieldValue('PORT');
    var unit = block.getFieldValue('UNIT');
    var isInch = (unit == 'INCH') ? 'true' : 'false';

    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    // Cairo.getDistance() gives 0 when no echo comes back, which looks like "very close".
    // Fixed here and not in the CairoRobot library, so that agents already installed get it too.
    Blockly.Arduino.definitions_['cairo_ultrasonic'] =
        '// Ultrasonic sensor: distance to the nearest object (400 cm = nothing near)\n' +
        'float readDistance(int port, bool inInches) {\n' +
        '  float distance = Cairo.getDistance(port, inInches);\n' +
        '  if (distance == 0) {  // no echo: let the sensor finish, then try once more\n' +
        '    delay(30);\n' +
        '    distance = Cairo.getDistance(port, inInches);\n' +
        '  }\n' +
        '  if (distance == 0) {  // still no echo: nothing near\n' +
        '    distance = inInches ? 157.5 : 400;\n' +
        '  }\n' +
        '  return distance;\n' +
        '}\n';

    // The order of operations ensures it is treated as a single value
    var code = 'readDistance(' + port + ', ' + isInch + ')';
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// ------------------------------------------------ LDR Sensor ------------------------------------------------
// This function reads the light intensity from the LDR sensor control block
Blockly.Arduino['cairo_ldr_get'] = function(block) {
    var port = block.getFieldValue('PORT');
    var mode = block.getFieldValue('MODE');
    var isPercentage = (mode == 'PERCENT') ? 'true' : 'false';

    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    var code = 'Cairo.getLDR(' + port + ', ' + isPercentage + ')';
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

// ------------------------------------------------ Time Control ------------------------------------------------
// This function reads the delay function for timing control
Blockly.Arduino['delay_function'] = function(block) {
    var milliseconds = block.getFieldValue('milliseconds');
    //var code = 'delay(' + milliseconds + ')';
    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    return 'delay(' + milliseconds + ');\n';
};

// ------------------------------------------------ Serial Monitor ------------------------------------------------
// This function prints data on the serial monitor - Serial.print()
Blockly.Arduino['cairo_serial_print'] = function(block) {
    // Get the code from the block snapped into "CONTENT"
    var serial_print_content = Blockly.Arduino.valueToCode(block, 'SERIAL_PRINT_CONTENT', Blockly.Arduino.ORDER_ATOMIC) || '" "';

    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    // Generates: Serial.println(data);
    return 'Serial.print(' + serial_print_content + ');\n';
};

// This function prints data on the serial monitor - Serial.println()
Blockly.Arduino['cairo_serial_println'] = function(block) {
    // Get the code from the block snapped into "CONTENT"
    var serial_println_content = Blockly.Arduino.valueToCode(block, 'SERIAL_PRINTLN_CONTENT', Blockly.Arduino.ORDER_ATOMIC) || '" "';

    Blockly.Arduino.includes_['cairo_lib'] = '#include <CairoRobot.h>';
    Blockly.Arduino.setups_['cairo_init'] = 'Cairo.begin();';

    // Generates: Serial.println(data);
    return 'Serial.println(' + serial_println_content + ');\n';
};

// ------------------------------------------------ Buzzer ------------------------------------------------
// The Cairo Robot board has a built-in buzzer on GPIO 9 (fixed by the PCB).
// tone() / noTone() come with the ESP32 core; they use LEDC channel 0, which the
// motors (analogWrite) and servos (ESP32Servo uses MCPWM on the ESP32-S3) leave free.
function cairoBuzzerSetup() {
    Blockly.Arduino.definitions_['cairo_buzzer'] =
        '// Cairo Robot Kit: built-in buzzer (GPIO 9 on the robot board)\n' +
        '#define CAIRO_BUZZER_PIN 9\n' +
        '\n' +
        '// Plays a sound for some milliseconds and waits until it ends (frequency 0 = silence).\n' +
        'void cairoBuzzerPlay(long frequency, long ms) {\n' +
        '  if (ms < 0) ms = 0;\n' +
        '  if (frequency <= 0) { noTone(CAIRO_BUZZER_PIN); delay(ms); return; }\n' +
        '  tone(CAIRO_BUZZER_PIN, frequency);\n' +
        '  delay(ms * 9 / 10);\n' +
        '  noTone(CAIRO_BUZZER_PIN);\n' +
        '  delay(ms - ms * 9 / 10);   // a tiny gap so notes in a row sound separate\n' +
        '}\n' +
        '\n' +
        '// Starts a sound that keeps playing until cairoBuzzerStop().\n' +
        'void cairoBuzzerStart(long frequency) {\n' +
        '  if (frequency <= 0) { noTone(CAIRO_BUZZER_PIN); return; }\n' +
        '  tone(CAIRO_BUZZER_PIN, frequency);\n' +
        '}\n' +
        '\n' +
        'void cairoBuzzerStop() {\n' +
        '  noTone(CAIRO_BUZZER_PIN);\n' +
        '}';
    Blockly.Arduino.setups_['cairo_buzzer'] = 'pinMode(CAIRO_BUZZER_PIN, OUTPUT);\n  digitalWrite(CAIRO_BUZZER_PIN, LOW);';
}

/** Frequency in Hz of a note (0-11) in an octave, rounded. A4 = 440 Hz. */
function cairoNoteFrequency(note, octave) {
    var midi = (Number(octave) + 1) * 12 + Number(note);
    return Math.round(440 * Math.pow(2, (midi - 69) / 12));
}

Blockly.Arduino['cairo_buzzer_tone'] = function(block) {
    cairoBuzzerSetup();
    var freq = Blockly.Arduino.valueToCode(block, 'FREQ', Blockly.Arduino.ORDER_ATOMIC) || '1000';
    var ms = Blockly.Arduino.valueToCode(block, 'DURATION', Blockly.Arduino.ORDER_ATOMIC) || '500';
    return 'cairoBuzzerPlay(' + freq + ', ' + ms + ');\n';
};

Blockly.Arduino['cairo_buzzer_note'] = function(block) {
    cairoBuzzerSetup();
    var hz = cairoNoteFrequency(block.getFieldValue('NOTE'), block.getFieldValue('OCTAVE'));
    var ms = block.getFieldValue('LENGTH');
    var name = block.getField('NOTE').getText() + block.getFieldValue('OCTAVE');
    return 'cairoBuzzerPlay(' + hz + ', ' + ms + ');   // ' + name + '\n';
};

Blockly.Arduino['cairo_buzzer_rest'] = function(block) {
    cairoBuzzerSetup();
    return 'cairoBuzzerPlay(0, ' + block.getFieldValue('LENGTH') + ');   // rest\n';
};

Blockly.Arduino['cairo_buzzer_start'] = function(block) {
    cairoBuzzerSetup();
    var freq = Blockly.Arduino.valueToCode(block, 'FREQ', Blockly.Arduino.ORDER_ATOMIC) || '1000';
    return 'cairoBuzzerStart(' + freq + ');\n';
};

Blockly.Arduino['cairo_buzzer_stop'] = function(block) {
    cairoBuzzerSetup();
    return 'cairoBuzzerStop();\n';
};

Blockly.Arduino['cairo_buzzer_beep'] = function(block) {
    cairoBuzzerSetup();
    var times = Blockly.Arduino.valueToCode(block, 'TIMES', Blockly.Arduino.ORDER_ATOMIC) || '1';
    var i = Blockly.Arduino.variableDB_ ? Blockly.Arduino.variableDB_.getDistinctName('beep', Blockly.VARIABLE_CATEGORY_NAME || 'VARIABLE') : 'beep';
    return 'for (int ' + i + ' = 0; ' + i + ' < ' + times + '; ' + i + '++) {\n' +
        '  cairoBuzzerPlay(2000, 120);\n' +
        '  delay(80);\n' +
        '}\n';
};

// Ready-made sounds: lists of {frequency, milliseconds}; 0 = rest.
var CAIRO_MELODIES = {
    STARTUP:  { name: 'Robot start', notes: [[523, 120], [659, 120], [784, 120], [1047, 260]] },
    SUCCESS:  { name: 'Success', notes: [[784, 120], [988, 120], [1319, 320]] },
    ERROR:    { name: 'Oops', notes: [[392, 220], [262, 420]] },
    SIREN:    { name: 'Siren', notes: [[880, 250], [660, 250], [880, 250], [660, 250], [880, 250], [660, 250]] },
    TWINKLE:  { name: 'Twinkle Twinkle', notes: [[523, 400], [523, 400], [784, 400], [784, 400], [880, 400], [880, 400], [784, 800],
                                                  [698, 400], [698, 400], [659, 400], [659, 400], [587, 400], [587, 400], [523, 800]] },
    BIRTHDAY: { name: 'Happy Birthday', notes: [[523, 300], [523, 100], [587, 400], [523, 400], [698, 400], [659, 800],
                                                 [523, 300], [523, 100], [587, 400], [523, 400], [784, 400], [698, 800],
                                                 [523, 300], [523, 100], [1047, 400], [880, 400], [698, 400], [659, 400], [587, 800],
                                                 [932, 300], [932, 100], [880, 400], [698, 400], [784, 400], [698, 800]] }
};

Blockly.Arduino['cairo_buzzer_melody'] = function(block) {
    cairoBuzzerSetup();
    var id = block.getFieldValue('MELODY');
    var m = CAIRO_MELODIES[id] || CAIRO_MELODIES.STARTUP;
    var arr = 'cairoMelody_' + id;
    Blockly.Arduino.definitions_['cairo_melody_' + id] =
        '// "' + m.name + '": {frequency in Hz, length in ms}\n' +
        'const int ' + arr + '[][2] = {' + m.notes.map(function(n) { return '{' + n[0] + ', ' + n[1] + '}'; }).join(', ') + '};';
    Blockly.Arduino.definitions_['cairo_melody_fn'] =
        'void cairoBuzzerMelody(const int notes[][2], int count) {\n' +
        '  for (int i = 0; i < count; i++) cairoBuzzerPlay(notes[i][0], notes[i][1]);\n' +
        '}';
    return 'cairoBuzzerMelody(' + arr + ', sizeof(' + arr + ') / sizeof(' + arr + '[0]));   // ' + m.name + '\n';
};
