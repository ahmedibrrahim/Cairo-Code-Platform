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

    // The order of operations ensures it is treated as a single value
    var code = 'Cairo.getDistance(' + port + ', ' + isInch + ')';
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