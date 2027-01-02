/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for loop blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.loops');

goog.require('Blockly.Arduino');

/* ------------------------------------------------------------------ */
/* Types: C++ needs one for every variable a loop makes                 */
/* ------------------------------------------------------------------ */

/** Biggest number an Arduino Uno or Nano can keep in an int. */
Blockly.Arduino.loops.MAX_INT = 32767;

/** Blocks whose code gives a type that their output check does not show. */
Blockly.Arduino.loops.BLOCK_TYPES = {
    'math_constant': 'float',
    'cairo_ultrasonic_get': 'float',
    'math_random_int': 'long',
    'mss_millis': 'long',
    'mss_ultrasonic_cm': 'long',
    'mss_serial_read_number': 'long'
};

/** The type that can hold both types. */
Blockly.Arduino.loops.widest = function (a, b) {
    var ORDER = ['bool', 'int', 'long', 'float', 'String'];
    return ORDER[Math.max(ORDER.indexOf(a), ORDER.indexOf(b))];
};

/** C++ type of the value a block gives: int, long, float, bool or String. */
Blockly.Arduino.loops.typeOf = function (block) {
    var loops = Blockly.Arduino.loops;
    var typeOfInput = function (name) {
        return loops.typeOf(block.getInputTargetBlock(name));
    };
    if (!block) {
        return 'int';
    }
    if (loops.BLOCK_TYPES[block.type]) {
        return loops.BLOCK_TYPES[block.type];
    }
    switch (block.type) {
        case 'math_number':
            var number = Number(block.getFieldValue('NUM'));
            if (number % 1 != 0) {
                return 'float';
            }
            return Math.abs(number) > loops.MAX_INT ? 'long' : 'int';
        case 'math_arithmetic':
            return block.getFieldValue('OP') == 'POWER' ? 'float' :
                    loops.widest(typeOfInput('A'), typeOfInput('B'));
        case 'math_single':
        case 'math_trig':
            return /^(NEG|ABS)$/.test(block.getFieldValue('OP')) ? typeOfInput('NUM') : 'float';
        case 'logic_ternary':
            return loops.widest(typeOfInput('THEN'), typeOfInput('ELSE'));
    }
    var variable = block.getVarModels()[0];
    if (variable) {
        return variable.type || loops.typeOfLoopVariable(block, variable.getId());
    }
    var check = block.outputConnection && block.outputConnection.getCheck();
    if (check && (check.indexOf('String') != -1 || check.indexOf('Colour') != -1)) {
        return 'String';
    }
    return check && check.indexOf('Boolean') != -1 ? 'bool' : 'int';
};

/** Type of a variable without a type of its own: the loop around the block makes it. */
Blockly.Arduino.loops.typeOfLoopVariable = function (block, id) {
    for (var parent = block.getParent(); parent; block = parent, parent = block.getParent()) {
        if (/^controls_for(Each)?$/.test(parent.type) && parent.getFieldValue('VAR') == id &&
                parent.getInputTargetBlock('DO') == block) {
            return parent.type == 'controls_for' ? Blockly.Arduino.loops.typeOfCounter(parent) :
                    Blockly.Arduino.loops.typeOfItems(parent);
        }
    }
    return 'int';
};

/** Type of the variable that a "count with" block counts in. */
Blockly.Arduino.loops.typeOfCounter = function (block) {
    var loops = Blockly.Arduino.loops;
    var to = block.getInputTargetBlock('TO');
    var by = block.getInputTargetBlock('BY');
    var type = loops.widest(loops.typeOf(block.getInputTargetBlock('FROM')), loops.typeOf(by));
    // The counter goes one step past the end, and that must fit too.
    var last = Math.abs(to && to.type == 'math_number' ? to.getFieldValue('NUM') : 0) +
            Math.abs(by && by.type == 'math_number' ? by.getFieldValue('NUM') : 1);
    if (loops.typeOf(to) == 'long' || last > loops.MAX_INT) {
        type = loops.widest(type, 'long');
    }
    return loops.widest(type, 'int');
};

/** The "create list with" block in a "for each" block, or null. */
Blockly.Arduino.loops.getItemList = function (block) {
    var list = block.getInputTargetBlock('LIST');
    return list && list.type == 'lists_create_with' && list.isEnabled() ? list : null;
};

/** Type of the items that a "for each" block visits. */
Blockly.Arduino.loops.typeOfItems = function (block) {
    var loops = Blockly.Arduino.loops;
    var list = loops.getItemList(block);
    var type = null;
    for (var i = 0; list && i < list.itemCount_; i++) {
        var item = list.getInputTargetBlock('ADD' + i);
        if (item) {
            type = type ? loops.widest(type, loops.typeOf(item)) : loops.typeOf(item);
        }
    }
    return type || block.getField('VAR').getVariable().type || 'int';
};

/**
 * True when the loop can use the learner's own variable. If not, the loop makes
 * its own: the variable has no type yet, or its type cannot hold the values
 * (an int that counts in steps of 0.5 would never move).
 */
Blockly.Arduino.loops.usesOwnVariable = function (block, type) {
    var own = block.getField('VAR').getVariable().type;
    return own == type || (own == 'float' && (type == 'int' || type == 'long'));
};

/* ------------------------------------------------------------------ */
/* Blocks                                                               */
/* ------------------------------------------------------------------ */

Blockly.Arduino['controls_repeat_ext'] = function (block) {
    // Repeat n times.
    var repeats, type;
    if (block.getField('TIMES')) {
        // Internal number.
        repeats = String(Number(block.getFieldValue('TIMES')));
        type = Number(repeats) > Blockly.Arduino.loops.MAX_INT ? 'long' : 'int';
    } else {
        // External number.
        repeats = Blockly.Arduino.valueToCode(block, 'TIMES',
                Blockly.Arduino.ORDER_NONE) || '0';
        type = Blockly.Arduino.loops.widest('int',
                Blockly.Arduino.loops.typeOf(block.getInputTargetBlock('TIMES')));
    }
    var branch = Blockly.Arduino.statementToCode(block, 'DO');
    branch = Blockly.Arduino.addLoopTrap(branch, block.id);
    var code = '';
    var loopVar = Blockly.Arduino.variableDB_.getDistinctName(
            'count', Blockly.Variables.NAME_TYPE);
    var endVar = repeats;
    if (!repeats.match(/^\w+$/) && !Blockly.isNumber(repeats)) {
        endVar = Blockly.Arduino.variableDB_.getDistinctName(
                'repeat_end', Blockly.Variables.NAME_TYPE);
        code += type + ' ' + endVar + ' = ' + repeats + ';\n';
    }
    code += 'for (' + (type == 'long' ? 'long ' : 'int ') + loopVar + ' = 0; ' +
            loopVar + ' < ' + endVar + '; ' +
            loopVar + '++) {\n' +
            branch + '}\n';
    return code;
};

Blockly.Arduino['controls_repeat'] =
        Blockly.Arduino['controls_repeat_ext'];

Blockly.Arduino['controls_whileUntil'] = function (block) {
    // Do while/until loop.
    var argument0 = Blockly.Arduino.valueToCode(this, 'BOOL', Blockly.Arduino.ORDER_NONE) || 'false';
    var branch = Blockly.Arduino.statementToCode(this, 'DO');
    if (Blockly.Arduino.INFINITE_LOOP_TRAP) {
        branch = Blockly.Arduino.INFINITE_LOOP_TRAP.replace(/%1/g,
                '\'' + this.id + '\'') + branch;
    }
    if (this.getFieldValue('MODE') == 'UNTIL') {
        if (!argument0.match(/^\w+$/)) {
            argument0 = '(' + argument0 + ')';
        }
        argument0 = '!' + argument0;
    }
    return 'while (' + argument0 + ') {\n' + branch + '}\n';
};

Blockly.Arduino['controls_for'] = function (block) {
    // For loop.
    var loops = Blockly.Arduino.loops;
    var variable0 = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
    var argument0 = Blockly.Arduino.valueToCode(block, 'FROM',
            Blockly.Arduino.ORDER_NONE) || '0';
    var argument1 = Blockly.Arduino.valueToCode(block, 'TO',
            Blockly.Arduino.ORDER_NONE) || '0';
    var increment = Blockly.Arduino.valueToCode(block, 'BY',
            Blockly.Arduino.ORDER_NONE) || '1';
    var branch = Blockly.Arduino.statementToCode(block, 'DO');
    branch = Blockly.Arduino.addLoopTrap(branch, block.id);
    var type = loops.typeOfCounter(block);
    var start = (loops.usesOwnVariable(block, type) ? '' : type + ' ') + variable0 + ' = ';
    var code = '';
    if (Blockly.isNumber(argument0) && Blockly.isNumber(argument1) &&
            Blockly.isNumber(increment)) {
        // All arguments are simple numbers.
        var up = parseFloat(argument0) <= parseFloat(argument1);
        code = 'for (' + start + argument0 + '; ' +
                variable0 + (up ? ' <= ' : ' >= ') + argument1 + '; ' +
                variable0;
        var step = Math.abs(parseFloat(increment));
        if (step == 1) {
            code += up ? '++' : '--';
        } else {
            code += (up ? ' += ' : ' -= ') + step;
        }
        code += ') {\n' + branch + '}\n';
    } else {
        // Keep the value of anything that is not a plain number or another
        // variable, so the loop works it out only once.
        var keep = function (value, input, suffix) {
            if (Blockly.isNumber(value) || (value.match(/^\w+$/) && value != variable0)) {
                return value;
            }
            var name = Blockly.Arduino.variableDB_.getDistinctName(
                    variable0 + suffix, Blockly.Variables.NAME_TYPE);
            code += loops.widest('int', loops.typeOf(block.getInputTargetBlock(input))) +
                    ' ' + name + ' = ' + value + ';\n';
            return name;
        };
        var startVar = keep(argument0, 'FROM', '_start');
        var endVar = keep(argument1, 'TO', '_end');
        // Determine loop direction at start, in case one of the bounds
        // changes during loop execution.
        var incVar = Blockly.Arduino.variableDB_.getDistinctName(
                variable0 + '_inc', Blockly.Variables.NAME_TYPE);
        code += type + ' ' + incVar + ' = ';
        if (Blockly.isNumber(increment)) {
            code += Math.abs(increment) + ';\n';
        } else {
            code += increment + ';\n' + incVar + ' = abs(' + incVar + ');\n';
        }
        code += 'if (' + startVar + ' > ' + endVar + ') {\n';
        code += Blockly.Arduino.INDENT + incVar + ' = -' + incVar + ';\n';
        code += '}\n';
        code += 'for (' + start + startVar + '; ' +
                incVar + ' >= 0 ? ' +
                variable0 + ' <= ' + endVar + ' : ' +
                variable0 + ' >= ' + endVar + '; ' +
                variable0 + ' += ' + incVar + ') {\n' +
                branch + '}\n';
    }
    return code;
};

Blockly.Arduino['controls_forEach'] = function (block) {
    // For each loop.
    var loops = Blockly.Arduino.loops;
    var variable0 = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
    var type = loops.typeOfItems(block);
    var code = '';
    var listVar;
    var list = loops.getItemList(block);
    if (list || !block.getInputTargetBlock('LIST')) {
        // C++ has no list values, so the items go in an array first.
        var EMPTY = {'String': '""', 'bool': 'false'};
        var items = [];
        for (var i = 0; list && i < list.itemCount_; i++) {
            var item = Blockly.Arduino.valueToCode(list, 'ADD' + i, Blockly.Arduino.ORDER_NONE);
            if (item && type == 'String' &&
                    loops.typeOf(list.getInputTargetBlock('ADD' + i)) != 'String') {
                item = 'String(' + item + ')';
            }
            items.push(item || EMPTY[type] || '0');
        }
        listVar = Blockly.Arduino.variableDB_.getDistinctName(
                variable0 + '_list', Blockly.Variables.NAME_TYPE);
        code += type + ' ' + listVar + '[] = {' + items.join(', ') + '};\n';
    } else {
        // The other list blocks do not write C++ yet, see docs/KNOWN_ISSUES.md.
        listVar = Blockly.Arduino.valueToCode(block, 'LIST', Blockly.Arduino.ORDER_NONE) || '{}';
    }
    var branch = Blockly.Arduino.statementToCode(block, 'DO');
    branch = Blockly.Arduino.addLoopTrap(branch, block.id);
    var itemVar = variable0;
    if (loops.usesOwnVariable(block, type)) {
        itemVar = Blockly.Arduino.variableDB_.getDistinctName(
                variable0 + '_item', Blockly.Variables.NAME_TYPE);
        branch = Blockly.Arduino.INDENT + variable0 + ' = ' + itemVar + ';\n' + branch;
    }
    code += 'for (' + type + ' ' + itemVar + ' : ' + listVar + ') {\n' + branch + '}\n';
    return code;
};

Blockly.Arduino['controls_flow_statements'] = function (block) {
    // Flow statements: continue, break. They only mean something inside a loop.
    if (!block.getSurroundLoop(block)) {
        return '';
    }
    switch (block.getFieldValue('FLOW')) {
        case 'BREAK':
            return 'break;\n';
        case 'CONTINUE':
            return 'continue;\n';
    }
    throw 'Unknown flow statement.';
};
