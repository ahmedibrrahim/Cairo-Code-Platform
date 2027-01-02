/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for functions blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.procedures');

goog.require('Blockly.Arduino');

/* ------------------------------------------------------------------ */
/* Types: C++ needs one for every input and for the result              */
/* ------------------------------------------------------------------ */

/** The "to do something" block around a block, or null. */
Blockly.Arduino.procedures.getAround = function (block) {
    var root = block.getRootBlock();
    return /^procedures_def(no)?return$/.test(root.type) ? root : null;
};

/**
 * The block that makes the function of a call block. Null when it is missing or
 * disabled, or when the call needs a result and the function gives none.
 */
Blockly.Arduino.procedures.getDefinition = function (block) {
    var definition = Blockly.Procedures.getDefinition(block.getProcedureCall(), block.workspace);
    return definition && definition.isEnabled() &&
            (!block.outputConnection || definition.type == 'procedures_defreturn') ? definition : null;
};

/** Type of an input of the function around a block, by its name. Null for any other name. */
Blockly.Arduino.procedures.typeOfParameter = function (block, name) {
    var procedures = Blockly.Arduino.procedures;
    var definition = procedures.getAround(block);
    for (var i = 0; definition && i < definition.arguments_.length; i++) {
        if (Blockly.Names.equals(definition.arguments_[i], name)) {
            return procedures.typesOf(definition).parameters[i] || 'int';
        }
    }
    return null;
};

/** The types of a function, as far as they are known: {parameters: [...], result: ...}. */
Blockly.Arduino.procedures.typesOf = function (definition) {
    return Blockly.Arduino.procedures.types_[definition.id] || {parameters: [], result: 'int'};
};

/** Type of the result of a call block. */
Blockly.Arduino.procedures.typeOfCall = function (block) {
    var definition = Blockly.Arduino.procedures.getDefinition(block);
    return definition ? Blockly.Arduino.procedures.typesOf(definition).result : 'int';
};

/** Every block that gives a function its result, with the input that holds it. */
Blockly.Arduino.procedures.getResults = function (definition) {
    var results = [{block: definition, input: 'RETURN'}];
    definition.getDescendants(false).forEach(function (block) {
        if (block.type == 'procedures_ifreturn') {
            results.push({block: block, input: 'VALUE'});
        }
    });
    return results;
};

/**
 * Work out the types of every function: an input from the values in the calls
 * and from the blocks that use it, the result from the "return" blocks. One
 * function can use another, so init() repeats this until nothing changes.
 */
Blockly.Arduino.procedures.updateTypes = function (workspace) {
    var loops = Blockly.Arduino.loops;
    var procedures = Blockly.Arduino.procedures;
    var widen = function (type, block, input) {
        var value = Blockly.Arduino.logic.getValueBlock(block, input);
        return !value ? type : type ? loops.widest(type, loops.typeOf(value)) : loops.typeOf(value);
    };
    return workspace.getTopBlocks(false).filter(function (block) {
        return procedures.getAround(block);
    }).map(function (definition) {
        var calls = Blockly.Procedures.getCallers(definition.getFieldValue('NAME'), workspace);
        var descendants = definition.getDescendants(false);
        var parameters = definition.arguments_.map(function (name, i) {
            var type = calls.reduce(function (type, call) {
                return widen(type, call, 'ARG' + i);
            }, '');
            return loops.typeOfUses(descendants.filter(function (block) {
                var variable = !/^procedures_/.test(block.type) && block.getVarModels()[0];
                return variable && Blockly.Names.equals(variable.name, name) &&
                        !loops.findLoopOfVariable(block, variable.getId());
            }), type) || 'int';
        });
        var result = definition.type == 'procedures_defreturn' ?
                procedures.getResults(definition).reduce(function (type, item) {
                    return widen(type, item.block, item.input);
                }, '') || 'int' : 'void';
        procedures.types_[definition.id] = {parameters: parameters, result: result};
        return parameters.concat(result).join();
    }).join(';');
};

/* ------------------------------------------------------------------ */
/* Blocks                                                               */
/* ------------------------------------------------------------------ */

Blockly.Arduino['procedures_defreturn'] = function (block) {
    // Define a procedure with a return value.
    var known = Blockly.Arduino.lists.known;
    var types = Blockly.Arduino.procedures.typesOf(block);
    var funcName = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('NAME'), Blockly.Procedures.NAME_TYPE);
    var branch = Blockly.Arduino.statementToCode(block, 'STACK');
    if (Blockly.Arduino.STATEMENT_PREFIX) {
        var id = block.id.replace(/\$/g, '$$$$');  // Issue 251.
        branch = Blockly.Arduino.prefixLines(
                Blockly.Arduino.STATEMENT_PREFIX.replace(/%1/g,
                        '\'' + id + '\''), Blockly.Arduino.INDENT) + branch;
    }
    if (Blockly.Arduino.INFINITE_LOOP_TRAP) {
        branch = Blockly.Arduino.INFINITE_LOOP_TRAP.replace(/%1/g,
                '\'' + block.id + '\'') + branch;
    }
    var returnValue = '';
    var returnType = 'void';
    if (block.type == 'procedures_defreturn') {
        // Always return something: a C++ function that forgets to crashes an ESP32.
        returnType = known(types.result);
        returnValue = Blockly.Arduino.INDENT + 'return ' + Blockly.Arduino.logic.valueAs(
                block, 'RETURN', returnType, Blockly.Arduino.ORDER_NONE) + ';\n';
    }
    var names = [];
    var args = block.arguments_.map(function (argument, i) {
        var name = Blockly.Arduino.variableDB_.getName(argument, Blockly.Variables.NAME_TYPE);
        if (names.indexOf(name) != -1) {
            // Two inputs with the same name: the blocks can only use the first.
            name = Blockly.Arduino.variableDB_.getDistinctName(name, Blockly.Variables.NAME_TYPE);
        }
        names.push(name);
        return known(types.parameters[i] || 'int') + ' ' + name;
    });
    var code = returnType + ' ' + funcName + '(' + args.join(', ') + ') {\n' +
            branch + returnValue + '}\n';
    code = Blockly.Arduino.scrub_(block, code);
    // Add % so as not to collide with helper functions in definitions list.
    Blockly.Arduino.definitions_['%' + funcName] = code;
    return null;
};

// Defining a procedure without a return value uses the same generator as
// a procedure with a return value.
Blockly.Arduino['procedures_defnoreturn'] =
        Blockly.Arduino['procedures_defreturn'];

/** Code of a call, or '' when the function does not exist or is disabled. */
Blockly.Arduino.procedures.call = function (block) {
    var definition = Blockly.Arduino.procedures.getDefinition(block);
    if (!definition) {
        return '';
    }
    var types = Blockly.Arduino.procedures.typesOf(definition);
    var args = definition.arguments_.map(function (argument, i) {
        return Blockly.Arduino.logic.valueAs(block, 'ARG' + i,
                Blockly.Arduino.lists.known(types.parameters[i] || 'int'), Blockly.Arduino.ORDER_NONE);
    });
    return Blockly.Arduino.variableDB_.getName(block.getFieldValue('NAME'), Blockly.Procedures.NAME_TYPE) +
            '(' + args.join(', ') + ')';
};

Blockly.Arduino['procedures_callreturn'] = function (block) {
    // Call a procedure with a return value.
    var lists = Blockly.Arduino.lists;
    var type = Blockly.Arduino.procedures.typeOfCall(block);
    return lists.convert(Blockly.Arduino.procedures.call(block) || '0', Blockly.Arduino.ORDER_ATOMIC,
            type, lists.typeInPlace(block, type));
};

Blockly.Arduino['procedures_callnoreturn'] = function (block) {
    // Call a procedure with no return value.
    var code = Blockly.Arduino.procedures.call(block);
    return code ? code + ';\n' : '';
};

Blockly.Arduino['procedures_ifreturn'] = function (block) {
    // Conditionally return value from a procedure. It only means something inside one.
    var definition = Blockly.Arduino.procedures.getAround(block);
    if (!definition) {
        return '';
    }
    var condition = Blockly.Arduino.valueToCode(block, 'CONDITION',
            Blockly.Arduino.ORDER_NONE) || 'false';
    var value = '';
    if (definition.type == 'procedures_defreturn') {
        value = ' ' + Blockly.Arduino.logic.valueAs(block, 'VALUE',
                Blockly.Arduino.lists.known(Blockly.Arduino.procedures.typesOf(definition).result),
                Blockly.Arduino.ORDER_NONE);
    }
    return 'if (' + condition + ') {\n' + Blockly.Arduino.INDENT + 'return' + value + ';\n}\n';
};
