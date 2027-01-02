/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for typed variable.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */

'use strict';

goog.provide('Blockly.Arduino.VariablesTyped');

goog.require('Blockly.Arduino');

/** Code that gives a variable a value. Every "set" block uses it. */
Blockly.Arduino.VariablesTyped.set = function (block, field) {
    var lists = Blockly.Arduino.lists;
    var varName = Blockly.Arduino.variableDB_.getName(block.getFieldValue(field), Blockly.Variables.NAME_TYPE);
    var type = Blockly.Arduino.loops.typeOf(block);
    var value = Blockly.Arduino.logic.getValueBlock(block, 'VALUE');
    var argument0;
    if (type == 'String' || lists.isList(type)) {
        argument0 = Blockly.Arduino.logic.valueAs(block, 'VALUE', type, Blockly.Arduino.ORDER_ASSIGNMENT);
    } else {
        argument0 = value && Blockly.Arduino.valueToCode(block, 'VALUE', Blockly.Arduino.ORDER_ASSIGNMENT);
        // The variable is a number or true/false: a text or a list must become one.
        argument0 = argument0 ? lists.convert(argument0, Blockly.Arduino.ORDER_ASSIGNMENT,
                Blockly.Arduino.loops.typeOf(value), type)[0] : '0';
    }
    return varName + ' = ' + argument0 + ';\n';
};

/** [code, order] of a variable, changed to the type that its place asks for. */
Blockly.Arduino.VariablesTyped.get = function (block, field) {
    var code = Blockly.Arduino.variableDB_.getName(block.getFieldValue(field), Blockly.Variables.NAME_TYPE);
    var type = Blockly.Arduino.loops.typeOfVariable(block);
    return Blockly.Arduino.lists.convert(code, Blockly.Arduino.ORDER_ATOMIC, type,
            Blockly.Arduino.lists.typeInPlace(block, type));
};

Blockly.Arduino['vars_set_int'] = function (block) {
    return Blockly.Arduino.VariablesTyped.set(block, 'VAR_SET_INT');
};

Blockly.Arduino['vars_get_int'] = function (block) {
    return Blockly.Arduino.VariablesTyped.get(block, 'VAR_GET_INT');
};

Blockly.Arduino['vars_set_float'] = function (block) {
    return Blockly.Arduino.VariablesTyped.set(block, 'VAR_SET_FLOAT');
};

Blockly.Arduino['vars_get_float'] = function (block) {
    return Blockly.Arduino.VariablesTyped.get(block, 'VAR_GET_FLOAT');
};

Blockly.Arduino['vars_set_string'] = function (block) {
    return Blockly.Arduino.VariablesTyped.set(block, 'VAR_SET_STRING');
};

Blockly.Arduino['vars_get_string'] = function (block) {
    return Blockly.Arduino.VariablesTyped.get(block, 'VAR_GET_STRING');
};

Blockly.Arduino['vars_set_boolean'] = function (block) {
    return Blockly.Arduino.VariablesTyped.set(block, 'VAR_SET_BOOLEAN');
};

Blockly.Arduino['vars_get_boolean'] = function (block) {
    return Blockly.Arduino.VariablesTyped.get(block, 'VAR_GET_BOOLEAN');
};

Blockly.Arduino['variables_set'] = function (block) {
    return Blockly.Arduino.VariablesTyped.set(block, 'VAR');
};

Blockly.Arduino['variables_get'] = function (block) {
    return Blockly.Arduino.VariablesTyped.get(block, 'VAR');
};
