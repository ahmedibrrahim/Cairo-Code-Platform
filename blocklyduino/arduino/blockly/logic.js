/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for logic blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.logic');

goog.require('Blockly.Arduino');

/** The "nothing" value of a C++ type. Arduino has no null for numbers or text. */
Blockly.Arduino.logic.emptyValue = function (type) {
    if (Blockly.Arduino.lists.isList(type)) {
        return Blockly.Arduino.lists.known(type) + '()';
    }
    return {'String': '""', 'bool': 'false'}[type] || '0';
};

/** The block in an input. Null when it is empty or holds the "null" block. */
Blockly.Arduino.logic.getValueBlock = function (block, name) {
    var value = block.getInputTargetBlock(name);
    return value && value.type != 'logic_null' ? value : null;
};

/** C++ type that the place where a value block is plugged in expects. */
Blockly.Arduino.logic.expectedType = function (block) {
    var logic = Blockly.Arduino.logic;
    var target = block.outputConnection && block.outputConnection.targetConnection;
    if (!target) {
        return 'int';
    }
    var parent = target.getSourceBlock();
    var siblings = {'logic_compare': ['A', 'B'], 'logic_ternary': ['THEN', 'ELSE']}[parent.type] || [];
    for (var i = 0; i < siblings.length; i++) {
        var sibling = logic.getValueBlock(parent, siblings[i]);
        if (sibling && sibling != block) {
            return Blockly.Arduino.loops.typeOf(sibling);
        }
    }
    var check = target.getCheck();
    if (check && check.indexOf('String') != -1) {
        return 'String';
    }
    if (check && check.indexOf('Boolean') != -1) {
        return 'bool';
    }
    if (parent.type == 'controls_switch') {
        return Blockly.Arduino.loops.typeOf(parent);
    }
    return parent.type == 'logic_ternary' ? logic.expectedType(parent) : 'int';
};

/**
 * Code of an input as a String object when the other side is text, so numbers
 * and text can meet. An empty input gives the "nothing" value of the type.
 */
Blockly.Arduino.logic.valueAs = function (block, name, type, order) {
    if (Blockly.Arduino.lists.isList(type)) {
        return Blockly.Arduino.lists.valueAs(block, name, type, order);
    }
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    var isText = type == 'String';
    var mustConvert = isText && value && Blockly.Arduino.loops.typeOf(value) != 'String';
    var code = value && Blockly.Arduino.valueToCode(block, name,
            mustConvert ? Blockly.Arduino.ORDER_NONE : order);
    if (!code) {
        return Blockly.Arduino.logic.emptyValue(type);
    }
    return mustConvert ? 'String(' + code + ')' : code;
};

Blockly.Arduino['controls_if'] = function (block) {
    // If/elseif/else condition.
    var n = 0;
    var code = '',
            branchCode,
            conditionCode;
    do {
        conditionCode = Blockly.Arduino.valueToCode(block, 'IF' + n,
                Blockly.Arduino.ORDER_NONE) || 'false';
        branchCode = Blockly.Arduino.statementToCode(block, 'DO' + n);
        code += (n > 0 ? ' else ' : '') +
                'if (' + conditionCode + ') {\n' + branchCode + '}';

        ++n;
    } while (block.getInput('IF' + n));

    if (block.getInput('ELSE')) {
        branchCode = Blockly.Arduino.statementToCode(block, 'ELSE');
        code += ' else {\n' + branchCode + '}';
    }
    return code + '\n';
};

Blockly.Arduino['logic_compare'] = function (block) {
    // Comparison operator.
    var OPERATORS = {
        'EQ': '==',
        'NEQ': '!=',
        'LT': '<',
        'LTE': '<=',
        'GT': '>',
        'GTE': '>='
    };
    var operator = OPERATORS[block.getFieldValue('OP')];
    var order = (operator == '==' || operator == '!=') ?
            Blockly.Arduino.ORDER_EQUALITY : Blockly.Arduino.ORDER_RELATIONAL;
    var logic = Blockly.Arduino.logic;
    var loops = Blockly.Arduino.loops;
    var blockA = logic.getValueBlock(block, 'A');
    var blockB = logic.getValueBlock(block, 'B');
    var type = blockA && blockB ? loops.widest(loops.typeOf(blockA), loops.typeOf(blockB)) :
            loops.typeOf(blockA || blockB);
    var argument0 = logic.valueAs(block, 'A', type, order);
    var argument1 = logic.valueAs(block, 'B', type, order);
    if (Blockly.Arduino.lists.isList(type)) {
        // Two lists are the same when they read the same.
        argument0 = 'String(' + argument0 + ')';
        argument1 = 'String(' + argument1 + ')';
    } else if (type == 'String' && (argument0.charAt(0) == '"' || (blockA && blockA.type == 'logic_ternary'))) {
        // Plain text is only an address in C++. A String compares the letters.
        argument0 = 'String(' + argument0 + ')';
    }
    var code = argument0 + ' ' + operator + ' ' + argument1;
    return [code, order];
};

Blockly.Arduino['logic_operation'] = function (block) {
    // Operations 'and', 'or'.
    var operator = (block.getFieldValue('OP') == 'AND') ? '&&' : '||';
    var order = (operator == '&&') ? Blockly.Arduino.ORDER_LOGICAL_AND :
            Blockly.Arduino.ORDER_LOGICAL_OR;
    var argument0 = Blockly.Arduino.valueToCode(block, 'A', order);
    var argument1 = Blockly.Arduino.valueToCode(block, 'B', order);
    if (!argument0 && !argument1) {
        // If there are no arguments, then the return value is false.
        argument0 = 'false';
        argument1 = 'false';
    } else {
        // Single missing arguments have no effect on the return value.
        var defaultArgument = (operator == '&&') ? 'true' : 'false';
        if (!argument0) {
            argument0 = defaultArgument;
        }
        if (!argument1) {
            argument1 = defaultArgument;
        }
    }
    var code = argument0 + ' ' + operator + ' ' + argument1;
    return [code, order];
};

Blockly.Arduino['logic_negate'] = function (block) {
    // Negation.
    var order = Blockly.Arduino.ORDER_UNARY_PREFIX;
    var argument0 = Blockly.Arduino.valueToCode(block, 'BOOL', order) || 'false';
    var code = '!' + argument0;
    return [code, order];
};

Blockly.Arduino['logic_boolean'] = function (block) {
    // Boolean values true and false.
    var code = (block.getFieldValue('BOOL') == 'TRUE') ? 'true' : 'false';
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['logic_null'] = function (block) {
    // Nothing: 0, false or empty text, whichever fits where the block is.
    var logic = Blockly.Arduino.logic;
    return [logic.emptyValue(logic.expectedType(block)), Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['logic_ternary'] = function (block) {
    // Ternary operator.
    var value_if = Blockly.Arduino.valueToCode(block, 'IF',
            Blockly.Arduino.ORDER_CONDITIONAL) || 'false';
    // C++ needs the same type on both sides.
    var logic = Blockly.Arduino.logic;
    var blockThen = logic.getValueBlock(block, 'THEN');
    var blockElse = logic.getValueBlock(block, 'ELSE');
    var type = blockThen && blockElse ? Blockly.Arduino.loops.typeOf(block) :
            blockThen || blockElse ? Blockly.Arduino.loops.typeOf(blockThen || blockElse) :
            logic.expectedType(block);
    if (Blockly.Arduino.lists.isList(type)) {
        type = Blockly.Arduino.lists.writtenType(block);
    }
    var value_then = logic.valueAs(block, 'THEN', type, Blockly.Arduino.ORDER_CONDITIONAL);
    var value_else = logic.valueAs(block, 'ELSE', type, Blockly.Arduino.ORDER_CONDITIONAL);
    var code = value_if + ' ? ' + value_then + ' : ' + value_else;
    return [code, Blockly.Arduino.ORDER_CONDITIONAL];
};

/**
 * True when a "break out of loop" block in this block belongs to a loop around
 * it. Inside a C++ switch, that break would only leave the switch.
 */
Blockly.Arduino.logic.breaksOuterLoop = function (block) {
    return block.getDescendants(false).some(function (child) {
        if (child.type != 'controls_flow_statements' || child.getFieldValue('FLOW') != 'BREAK') {
            return false;
        }
        for (var loop = child.getSurroundLoop(child); loop; loop = loop.getSurroundParent()) {
            if (loop == block) {
                return false;
            }
        }
        return true;
    });
};

Blockly.Arduino['controls_switch'] = function (block) {
    // switch/var/case/do/default function
    var logic = Blockly.Arduino.logic;
    var loops = Blockly.Arduino.loops;
    var variable = block.getField('SWVAR').getVariable();
    var switchvar = Blockly.Arduino.variableDB_.getName(variable.getId(), Blockly.Variables.NAME_TYPE);
    var type = loops.typeOf(block);
    var cases = [];
    for (var n = 0; block.getInput('CASE' + n); n++) {
        cases.push({
            value: logic.getValueBlock(block, 'CASE' + n),
            branch: Blockly.Arduino.statementToCode(block, 'DO' + n)
        });
    }
    var defaultBranch = block.getInput('DEFAULT') ?
            Blockly.Arduino.statementToCode(block, 'DEFAULT') : null;
    var code = '';

    // C++ allows a switch only on whole numbers, with cases that are fixed and
    // all different. Anything else becomes if / else if, which does the same.
    var seen = {};
    var canSwitch = /^(bool|int|long)$/.test(type) && !logic.breaksOuterLoop(block);
    cases.forEach(function (item, n) {
        item.code = logic.valueAs(block, 'CASE' + n, type, Blockly.Arduino.ORDER_NONE);
        var itemType = loops.typeOf(item.value);
        var number = {'true': 1, 'false': 0}[item.code];
        number = number === undefined ? Number(item.code) : number;
        if ((item.value && !/^(math_number|logic_boolean)$/.test(item.value.type)) || seen[number] ||
                itemType == 'float' || (itemType == 'long' && type != 'long')) {
            canSwitch = false;
        }
        seen[number] = true;
    });
    if (canSwitch) {
        // The { } let a case make its own variables.
        cases.forEach(function (item) {
            code += Blockly.Arduino.INDENT + 'case ' + item.code + ': {\n' +
                    Blockly.Arduino.prefixLines(item.branch + Blockly.Arduino.INDENT + 'break;\n',
                            Blockly.Arduino.INDENT) +
                    Blockly.Arduino.INDENT + '}\n';
        });
        if (defaultBranch !== null) {
            code += Blockly.Arduino.INDENT + 'default: {\n' +
                    Blockly.Arduino.prefixLines(defaultBranch, Blockly.Arduino.INDENT) +
                    Blockly.Arduino.INDENT + '}\n';
        }
        return 'switch (' + switchvar + ') {\n' + code + '}\n';
    }
    cases.forEach(function (item, n) {
        var left = switchvar;
        var both = loops.widest(type, item.value ? loops.typeOf(item.value) : type);
        if (Blockly.Arduino.lists.isList(both)) {
            both = 'String';
        }
        if (both == 'String' && type != 'String') {
            left = 'String(' + switchvar + ')';
        }
        var right = logic.valueAs(block, 'CASE' + n, both, Blockly.Arduino.ORDER_EQUALITY);
        code += (n ? ' else ' : '') + 'if (' + left + ' == ' + right + ') {\n' + item.branch + '}';
    });
    if (defaultBranch !== null) {
        code += ' else {\n' + defaultBranch + '}';
    }
    return code + '\n';
};
