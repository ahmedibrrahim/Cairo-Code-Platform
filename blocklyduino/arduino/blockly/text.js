/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for text blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.texts');

goog.require('Blockly.Arduino');

/**
 * Code of a text input as a String object, which has methods like length().
 * Plain text in quotes has none in C++.
 */
Blockly.Arduino.texts.object = function (block, name) {
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    var code = Blockly.Arduino.logic.valueAs(block, name, 'String', Blockly.Arduino.ORDER_UNARY_POSTFIX);
    if (code.charAt(0) == '"' || (value && value.type == 'logic_ternary')) {
        return 'String(' + code + ')';
    }
    return code;
};

/** Code of a text input for a helper function. */
Blockly.Arduino.texts.argument = function (block, name) {
    return Blockly.Arduino.logic.valueAs(block, name, 'String', Blockly.Arduino.ORDER_NONE);
};

/** [code, order] of a call to a helper function that is added to the program once. */
Blockly.Arduino.texts.call = function (name, type, parameters, body, args) {
    var functionName = Blockly.Arduino.provideFunction_(name, [
        type + ' ' + Blockly.Arduino.FUNCTION_NAME_PLACEHOLDER_ + '(' + parameters + ') {'
    ].concat(body.map(function (line) {
        return '  ' + line;
    }), '}'));
    return [functionName + '(' + args.join(', ') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/**
 * A letter's place for a helper function: 1 is the first letter, -1 the last.
 */
Blockly.Arduino.texts.place = function (block, where, input) {
    if (where == 'FIRST') {
        return '1';
    }
    if (where == 'LAST') {
        return '-1';
    }
    var fromEnd = where == 'FROM_END';
    var place = Blockly.Arduino.MathArduino.number(block, input,
            fromEnd ? Blockly.Arduino.ORDER_UNARY_PREFIX : Blockly.Arduino.ORDER_NONE, '1');
    return fromEnd ? '-' + place : place;
};

Blockly.Arduino['text'] = function (block) {
    // Text value.
    var code = Blockly.Arduino.quote_(block.getFieldValue('TEXT'));
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['text_join'] = function (block) {
    // Create a string made up of any number of elements of any type.
    var elements = [];
    for (var i = 0; i < block.itemCount_; i++) {
        if (!Blockly.Arduino.logic.getValueBlock(block, 'ADD' + i)) {
            continue;
        }
        // The first one must be a String. C++ then adds text and numbers to it.
        elements.push(elements.length ?
                Blockly.Arduino.valueToCode(block, 'ADD' + i, Blockly.Arduino.ORDER_ADDITIVE) :
                Blockly.Arduino.texts.object(block, 'ADD' + i));
    }
    elements = elements.filter(Boolean);
    return elements.length > 1 ? [elements.join(' + '), Blockly.Arduino.ORDER_ADDITIVE] :
            [elements[0] || '""', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['text_append'] = function (block) {
    // Append to a variable in place.
    var varName = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
    var type = Blockly.Arduino.loops.typeOf(block);
    if (Blockly.Arduino.lists.isList(type)) {
        // Behind a list, the text becomes the last item.
        return varName + '.add(' + Blockly.Arduino.logic.valueAs(block, 'TEXT',
                Blockly.Arduino.lists.itemOf(type), Blockly.Arduino.ORDER_NONE) + ');\n';
    }
    if (type == 'String') {
        var value = Blockly.Arduino.logic.getValueBlock(block, 'TEXT') &&
                Blockly.Arduino.valueToCode(block, 'TEXT', Blockly.Arduino.ORDER_ASSIGNMENT) || '""';
        return varName + ' += ' + value + ';\n';
    }
    // A number: write the text behind its digits, then read it as a number again.
    return varName + ' = (String(' + varName + ') + ' + Blockly.Arduino.texts.object(block, 'TEXT') +
            ')' + (type == 'float' ? '.toFloat()' : '.toInt()') + ';\n';
};

/** Code for the number of items when an input holds a list. Empty for text. */
Blockly.Arduino.texts.countItems = function (block, name) {
    var lists = Blockly.Arduino.lists;
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    if (!value || !lists.isList(Blockly.Arduino.loops.typeOf(value))) {
        return '';
    }
    if (value.type == 'lists_create_with') {
        return String(value.itemCount_);
    }
    return lists.valueAs(block, name, lists.writtenTypeOfInput(block, name),
            Blockly.Arduino.ORDER_UNARY_POSTFIX) + '.length()';
};

Blockly.Arduino['text_length'] = function (block) {
    // String or list length.
    var count = Blockly.Arduino.texts.countItems(block, 'VALUE');
    if (count) {
        return [count, Blockly.Arduino.ORDER_ATOMIC];
    }
    // length() is unsigned: without (int), 3 - 5 would be a huge number.
    return ['(int)' + Blockly.Arduino.texts.object(block, 'VALUE') + '.length()',
        Blockly.Arduino.ORDER_UNARY_PREFIX];
};

Blockly.Arduino['text_isEmpty'] = function (block) {
    // Is the text or the list empty?
    var length = Blockly.Arduino.texts.countItems(block, 'VALUE') ||
            Blockly.Arduino.texts.object(block, 'VALUE') + '.length()';
    return [length + ' == 0', Blockly.Arduino.ORDER_EQUALITY];
};

Blockly.Arduino['text_indexOf'] = function (block) {
    // Search the text for a substring.
    var operator = block.getFieldValue('END') == 'FIRST' ?
            'indexOf' : 'lastIndexOf';
    var substring = Blockly.Arduino.texts.argument(block, 'FIND');
    var code = Blockly.Arduino.texts.object(block, 'VALUE') + '.' + operator + '(' + substring + ')';
    // The blocks count letters from 1, C++ from 0. Not found gives 0.
    if (block.workspace.options.oneBasedIndex) {
        return [code + ' + 1', Blockly.Arduino.ORDER_ADDITIVE];
    }
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['text_charAt'] = function (block) {
    // Get letter at index.
    // Note: Until January 2013 this block did not have the WHERE input.
    var texts = Blockly.Arduino.texts;
    var where = block.getFieldValue('WHERE') || 'FROM_START';
    var text = texts.argument(block, 'VALUE');
    if (where == 'RANDOM') {
        return texts.call('randomLetter', 'String', 'String text', [
            'int place = random(text.length());',
            'return text.substring(place, place + 1);'
        ], [text]);
    }
    return texts.call('letterAt', 'String', 'String text, int place', [
        '// 1 is the first letter, -1 is the last letter.',
        'int length = text.length();',
        'if (place < 0) {',
        '  place = length + place + 1;',
        '}',
        'if (place < 1 || place > length) {',
        '  return "";',
        '}',
        'return text.substring(place - 1, place);'
    ], [text, texts.place(block, where, 'AT')]);
};

Blockly.Arduino['text_getSubstring'] = function (block) {
    // Get substring.
    var texts = Blockly.Arduino.texts;
    return texts.call('textPart', 'String', 'String text, int from, int to', [
        '// 1 is the first letter, -1 is the last letter.',
        'int length = text.length();',
        'if (from < 0) {',
        '  from = length + from + 1;',
        '}',
        'if (to < 0) {',
        '  to = length + to + 1;',
        '}',
        'from = max(from, 1);',
        'to = min(to, length);',
        'if (from > to) {',
        '  return "";',
        '}',
        'return text.substring(from - 1, to);'
    ], [texts.argument(block, 'STRING'), texts.place(block, block.getFieldValue('WHERE1'), 'AT1'),
        texts.place(block, block.getFieldValue('WHERE2'), 'AT2')]);
};

// Arduino's toUpperCase(), trim() and replace() change the text itself and
// return nothing. These helper functions work on a copy and return it.

Blockly.Arduino['text_changeCase'] = function (block) {
    // Change capitalization.
    var texts = Blockly.Arduino.texts;
    var text = [texts.argument(block, 'TEXT')];
    switch (block.getFieldValue('CASE')) {
        case 'UPPERCASE':
            return texts.call('textUpperCase', 'String', 'String text',
                    ['text.toUpperCase();', 'return text;'], text);
        case 'LOWERCASE':
            return texts.call('textLowerCase', 'String', 'String text',
                    ['text.toLowerCase();', 'return text;'], text);
    }
    return texts.call('textTitleCase', 'String', 'String text', [
        'text.toLowerCase();',
        'for (int i = 0; i < (int)text.length(); i++) {',
        '  // A letter at the start or after a space starts a word.',
        '  if (i == 0 || text.charAt(i - 1) == \' \') {',
        '    text.setCharAt(i, toupper(text.charAt(i)));',
        '  }',
        '}',
        'return text;'
    ], text);
};

Blockly.Arduino['text_trim'] = function (block) {
    // Trim spaces.
    var texts = Blockly.Arduino.texts;
    var text = [texts.argument(block, 'TEXT')];
    switch (block.getFieldValue('MODE')) {
        case 'LEFT':
            return texts.call('textTrimLeft', 'String', 'String text', [
                'while (text.length() > 0 && isspace(text.charAt(0))) {',
                '  text.remove(0, 1);',
                '}',
                'return text;'
            ], text);
        case 'RIGHT':
            return texts.call('textTrimRight', 'String', 'String text', [
                'while (text.length() > 0 && isspace(text.charAt(text.length() - 1))) {',
                '  text.remove(text.length() - 1, 1);',
                '}',
                'return text;'
            ], text);
    }
    return texts.call('textTrim', 'String', 'String text', ['text.trim();', 'return text;'], text);
};

Blockly.Arduino['text_print'] = function (block) {
    // Print statement: a line in the Serial Monitor.
    MSSGen.serial();
    return 'Serial.println(' + MSSGen.val(block, 'TEXT', '""') + ');\n';
};

Blockly.Arduino['text_prompt_ext'] = function (block) {
    // Prompt function: asks in the Serial Monitor and waits for the answer.
    MSSGen.serial();
    var message = block.getField('TEXT') ?
            // Internal message.
            Blockly.Arduino.quote_(block.getFieldValue('TEXT')) :
            // External message.
            Blockly.Arduino.texts.argument(block, 'TEXT');
    var code = Blockly.Arduino.texts.call('askText', 'String', 'String question', [
        'Serial.println(question);',
        'while (Serial.available() == 0) {',
        '  delay(10);  // Wait for the answer.',
        '}',
        'String answer = Serial.readStringUntil(\'\\n\');',
        'answer.trim();',
        'return answer;'
    ], [message])[0];
    if (block.getFieldValue('TYPE') == 'NUMBER') {
        code += '.toFloat()';
    }
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['text_prompt'] = Blockly.Arduino['text_prompt_ext'];

Blockly.Arduino['text_count'] = function (block) {
    // Count how many times some text is in some other text.
    var texts = Blockly.Arduino.texts;
    return texts.call('textCount', 'int', 'String text, String part', [
        'int count = 0;',
        'int place = part.length() > 0 ? text.indexOf(part) : -1;',
        'while (place >= 0) {',
        '  count++;',
        '  place = text.indexOf(part, place + part.length());',
        '}',
        'return count;'
    ], [texts.argument(block, 'TEXT'), texts.argument(block, 'SUB')]);
};

Blockly.Arduino['text_replace'] = function (block) {
    // Replace some text everywhere in some other text.
    var texts = Blockly.Arduino.texts;
    return texts.call('textReplace', 'String', 'String text, String from, String to',
            ['text.replace(from, to);', 'return text;'],
            [texts.argument(block, 'TEXT'), texts.argument(block, 'FROM'), texts.argument(block, 'TO')]);
};

Blockly.Arduino['text_reverse'] = function (block) {
    // Write the letters in the opposite order.
    var texts = Blockly.Arduino.texts;
    return texts.call('textReverse', 'String', 'String text', [
        'String reversed = "";',
        'for (int i = text.length() - 1; i >= 0; i--) {',
        '  reversed += text.charAt(i);',
        '}',
        'return reversed;'
    ], [texts.argument(block, 'TEXT')]);
};
