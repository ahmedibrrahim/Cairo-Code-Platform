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
    'math_round': 'long',
    'mss_millis': 'long',
    'mss_ultrasonic_cm': 'long',
    'mss_serial_read_number': 'long'
};

/** The type that can hold both types. */
Blockly.Arduino.loops.widest = function (a, b) {
    var lists = Blockly.Arduino.lists;
    if (lists.isList(a) || lists.isList(b)) {
        return lists.widest(a, b);
    }
    var ORDER = ['bool', 'int', 'long', 'float', 'String'];
    return ORDER[Math.max(ORDER.indexOf(a), ORDER.indexOf(b))];
};

/** C++ type of the value a block gives: int, long, float, bool, String or List<...>. */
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
        case 'math_constrain':
            return loops.widest(typeOfInput('VALUE'),
                    loops.widest(typeOfInput('LOW'), typeOfInput('HIGH')));
        case 'math_modulo':
            return loops.widest(typeOfInput('DIVIDEND'), typeOfInput('DIVISOR'));
        case 'math_on_list':
            return /^(AVERAGE|MEDIAN|STD_DEV)$/.test(block.getFieldValue('OP')) ? 'float' :
                    loops.typeOfNumbers(block);
        case 'text_prompt':
        case 'text_prompt_ext':
            return block.getFieldValue('TYPE') == 'NUMBER' ? 'float' : 'String';
        case 'logic_ternary':
            return loops.widest(typeOfInput('THEN'), typeOfInput('ELSE'));
        case 'procedures_callreturn':
            return Blockly.Arduino.lists.typeInPlace(block, Blockly.Arduino.procedures.typeOfCall(block));
        case 'variables_get':
        case 'vars_get_int':
        case 'vars_get_float':
        case 'vars_get_string':
        case 'vars_get_boolean':
            return Blockly.Arduino.lists.typeInPlace(block, loops.typeOfVariable(block));
        case 'lists_create_empty':
        case 'lists_create_with':
        case 'lists_repeat':
        case 'lists_getSublist':
        case 'lists_sort':
        case 'lists_reverse':
        case 'lists_split':
        case 'lists_getIndex':
            return Blockly.Arduino.lists.typeOf(block);
    }
    if (block.getVarModels().length) {
        return loops.typeOfVariable(block);
    }
    var check = block.outputConnection && block.outputConnection.getCheck();
    if (check && (check.indexOf('String') != -1 || check.indexOf('Colour') != -1)) {
        return 'String';
    }
    return check && check.indexOf('Boolean') != -1 ? 'bool' : 'int';
};

/** Type of the variable in a block: a loop or a function around it can make its own. */
Blockly.Arduino.loops.typeOfVariable = function (block) {
    var variable = block.getVarModels()[0];
    var id = variable.getId();
    if (!variable.type && Blockly.Arduino.loops.findLoopOfVariable(block, id)) {
        return Blockly.Arduino.loops.typeOfLoopVariable(block, id);
    }
    return Blockly.Arduino.procedures.typeOfParameter(block, variable.name) ||
            variable.type || Blockly.Arduino.untypedVariables_[id] || 'int';
};

/** The loop around a block that counts in this variable, or null. */
Blockly.Arduino.loops.findLoopOfVariable = function (block, id) {
    for (var parent = block.getParent(); parent; block = parent, parent = block.getParent()) {
        if (/^controls_for(Each)?$/.test(parent.type) && parent.getFieldValue('VAR') == id &&
                parent.getInputTargetBlock('DO') == block) {
            return parent;
        }
    }
    return null;
};

/** Type of a variable without a type of its own: the loop around the block makes it. */
Blockly.Arduino.loops.typeOfLoopVariable = function (block, id) {
    var loop = Blockly.Arduino.loops.findLoopOfVariable(block, id);
    return loop.type == 'controls_for' ? Blockly.Arduino.loops.typeOfCounter(loop) :
            Blockly.Arduino.loops.typeOfItems(loop);
};

/**
 * The type a variable needs for everything these blocks do with it. It starts
 * with the given type, or '' for none.
 */
Blockly.Arduino.loops.typeOfUses = function (blocks, type) {
    var loops = Blockly.Arduino.loops;
    var isMeasured = false;
    var widen = function (other) {
        type = type ? loops.widest(type, other) : other;
    };
    blocks.forEach(function (block) {
        var target = block.outputConnection && block.outputConnection.targetConnection;
        var check = target && target.getCheck() || [];
        var parent = target && target.getSourceBlock();
        if (block.type == 'controls_for') {
            widen(loops.typeOfCounter(block));
        } else if (block.type == 'controls_forEach') {
            widen(loops.typeOfItems_(block) || 'int');
        } else if (check.indexOf('Array') != -1) {
            if (check.indexOf('String') != -1) {
                // "length of" takes both, so it does not show which one this is.
                isMeasured = true;
                return;
            }
            widen('List<>');
            if (parent.type == 'lists_setIndex') {
                widen(Blockly.Arduino.lists.listOf(loops.typeOf(parent.getInputTargetBlock('TO'))));
            }
        } else if (block.type == 'text_append' || check.indexOf('String') != -1 || check.indexOf('Colour') != -1) {
            widen('String');
        } else if (/^(variables|vars)_set/.test(block.type)) {
            widen(loops.typeOf(block.getInputTargetBlock('VALUE')));
        } else if (block.type == 'math_change') {
            widen(loops.typeOf(block.getInputTargetBlock('DELTA')));
        }
    });
    return isMeasured && !Blockly.Arduino.lists.isList(type) ? 'String' : type;
};

/**
 * Type for a variable that has none, from the blocks that use it. Null when
 * only loops and functions use it: those declare it themselves.
 */
Blockly.Arduino.loops.typeOfUntyped = function (variable) {
    var loops = Blockly.Arduino.loops;
    var id = variable.getId();
    // For a block that asks for the type while it is being worked out.
    Blockly.Arduino.untypedVariables_[id] = Blockly.Arduino.untypedVariables_[id] || 'int';
    var uses = variable.workspace.getVariableUsesById(id).filter(function (block) {
        return !/^procedures_/.test(block.type) &&
                !Blockly.Arduino.procedures.typeOfParameter(block, variable.name);
    });
    var isLoop = function (block) {
        return /^controls_for(Each)?$/.test(block.type);
    };
    var shared = uses.filter(function (block) {
        return !isLoop(block) && !loops.findLoopOfVariable(block, id);
    });
    Blockly.Arduino.untypedVariables_[id] = shared.length ?
            loops.typeOfUses(uses.filter(isLoop).concat(shared), 'int') : null;
    return Blockly.Arduino.untypedVariables_[id];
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

/**
 * The items of the list in a block's LIST input, as the blocks and inputs that
 * hold them. Null when only the running program knows them, like for a variable.
 */
Blockly.Arduino.loops.getItems = function (block) {
    var loops = Blockly.Arduino.loops;
    var list = Blockly.Arduino.logic.getValueBlock(block, 'LIST');
    if (!list || !list.isEnabled()) {
        return [];
    }
    if (!Blockly.Arduino.lists.isList(loops.typeOf(list))) {
        // One value, like "most common number", is a list of one item.
        return [{block: block, input: 'LIST'}];
    }
    if (list.type != 'lists_create_with') {
        return null;
    }
    var items = [];
    for (var i = 0; i < list.itemCount_; i++) {
        items.push({block: list, input: 'ADD' + i});
    }
    return items;
};

/** The type that can hold every item of the list, or null without items. */
Blockly.Arduino.loops.typeOfItems_ = function (block) {
    var loops = Blockly.Arduino.loops;
    var items = loops.getItems(block);
    if (!items) {
        return Blockly.Arduino.lists.itemOf(Blockly.Arduino.lists.writtenTypeOfInput(block, 'LIST'));
    }
    return items.reduce(function (type, item) {
        var value = Blockly.Arduino.logic.getValueBlock(item.block, item.input);
        return !value ? type : type ? loops.widest(type, loops.typeOf(value)) : loops.typeOf(value);
    }, null);
};

/** Type of the items that a "for each" block visits. */
Blockly.Arduino.loops.typeOfItems = function (block) {
    return Blockly.Arduino.lists.known(Blockly.Arduino.loops.typeOfItems_(block) ||
            block.getField('VAR').getVariable().type || 'int');
};

/** Type for doing math with the items of a list: long or float. */
Blockly.Arduino.loops.typeOfNumbers = function (block) {
    return /^(float|String|List<.*)$/.test(Blockly.Arduino.loops.typeOfItems_(block)) ? 'float' : 'long';
};

/**
 * True when the loop can use the learner's own variable. If not, the loop makes
 * its own: the variable has no type yet, or its type cannot hold the values
 * (an int that counts in steps of 0.5 would never move).
 */
Blockly.Arduino.loops.usesOwnVariable = function (block, type) {
    var variable = block.getField('VAR').getVariable();
    var own = Blockly.Arduino.procedures.typeOfParameter(block, variable.name) ||
            variable.type || Blockly.Arduino.untypedVariables_[variable.getId()];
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

/** True when a block inside the loop may change the list that the loop visits. */
Blockly.Arduino.loops.canChangeList = function (block) {
    var inside = block.getInputTargetBlock('DO');
    return !!inside && inside.getDescendants(false).some(function (child) {
        return /^(lists_setIndex|variables_set|math_change|text_append|procedures_call.*)$/.test(child.type) ||
                (child.type == 'lists_getIndex' && child.getFieldValue('MODE') != 'GET');
    });
};

Blockly.Arduino['controls_forEach'] = function (block) {
    // For each loop.
    var loops = Blockly.Arduino.loops;
    var variable0 = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
    var type = loops.typeOfItems(block);
    var code = '';
    var listVar;
    var items = loops.getItems(block);
    if (items) {
        // The items never change, so they fit in an array.
        items = items.map(function (item) {
            return Blockly.Arduino.logic.valueAs(item.block, item.input, type, Blockly.Arduino.ORDER_NONE);
        });
        listVar = Blockly.Arduino.variableDB_.getDistinctName(
                variable0 + '_list', Blockly.Variables.NAME_TYPE);
        code += type + ' ' + listVar + '[] = {' + items.join(', ') + '};\n';
    } else {
        var listType = Blockly.Arduino.lists.writtenTypeOfInput(block, 'LIST');
        listVar = Blockly.Arduino.lists.valueAs(block, 'LIST', listType, Blockly.Arduino.ORDER_NONE);
        if (/^\w+$/.test(listVar) && loops.canChangeList(block)) {
            // Visit a copy: a list that grows or shrinks moves its items in the memory.
            var copyVar = Blockly.Arduino.variableDB_.getDistinctName(
                    variable0 + '_list', Blockly.Variables.NAME_TYPE);
            code += listType + ' ' + copyVar + ' = ' + listVar + ';\n';
            listVar = copyVar;
        }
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
