/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for colour blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.colour');

goog.require('Blockly.Arduino');

// A colour is a text like "#ff8000": two hexadecimal digits each for red, green and blue.

/** Name of a helper function that writes three numbers from 0 to 255 as a colour. */
Blockly.Arduino.colour.provideText = function () {
    return Blockly.Arduino.provideFunction_('colourText', [
        'String ' + Blockly.Arduino.FUNCTION_NAME_PLACEHOLDER_ + '(byte red, byte green, byte blue) {',
        '  char text[8];',
        '  snprintf(text, sizeof(text), "#%02x%02x%02x", red, green, blue);',
        '  return text;',
        '}']);
};

/** Code of a colour input. An empty one is black. */
Blockly.Arduino.colour.argument = function (block, name) {
    return Blockly.Arduino.logic.getValueBlock(block, name) ?
            Blockly.Arduino.texts.argument(block, name) : '"#000000"';
};

Blockly.Arduino['colour_picker'] = function (block) {
    // Colour picker.
    var code = '\"' + block.getFieldValue('COLOUR') + '\"';
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['colour_random'] = function (block) {
    // Generate a random colour.
    return [Blockly.Arduino.colour.provideText() + '(random(256), random(256), random(256))',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['colour_rgb'] = function (block) {
    // Compose a colour from RGB components expressed as percentages.
    var colourText = Blockly.Arduino.colour.provideText();
    var parts = ['RED', 'GREEN', 'BLUE'].map(function (name) {
        return Blockly.Arduino.MathArduino.number(block, name, Blockly.Arduino.ORDER_NONE, '0');
    });
    return Blockly.Arduino.texts.call('colourRgb', 'String', 'float red, float green, float blue', [
        '// From 0 to 100 percent, to 0 to 255.',
        'red = constrain(red, 0, 100) * 255 / 100;',
        'green = constrain(green, 0, 100) * 255 / 100;',
        'blue = constrain(blue, 0, 100) * 255 / 100;',
        'return ' + colourText + '(round(red), round(green), round(blue));'
    ], parts);
};

Blockly.Arduino['colour_blend'] = function (block) {
    // Blend two colours together.
    var colourText = Blockly.Arduino.colour.provideText();
    return Blockly.Arduino.texts.call('colourBlend', 'String', 'String first, String second, float ratio', [
        '// Ratio 0 is the first colour, 1 is the second.',
        'ratio = constrain(ratio, 0, 1);',
        'int mix[3];',
        'for (int i = 0; i < 3; i++) {',
        '  // Red, green and blue are two hexadecimal digits each.',
        '  int from = strtol(first.substring(i * 2 + 1, i * 2 + 3).c_str(), NULL, 16);',
        '  int to = strtol(second.substring(i * 2 + 1, i * 2 + 3).c_str(), NULL, 16);',
        '  mix[i] = round(from + (to - from) * ratio);',
        '}',
        'return ' + colourText + '(mix[0], mix[1], mix[2]);'
    ], [Blockly.Arduino.colour.argument(block, 'COLOUR1'), Blockly.Arduino.colour.argument(block, 'COLOUR2'),
        Blockly.Arduino.MathArduino.number(block, 'RATIO', Blockly.Arduino.ORDER_NONE, '0.5')]);
};
