/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for maths blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.MathArduino');

goog.require('Blockly.Arduino');

/** Code of a number input. An empty input, or the "null" block, gives the fallback. */
Blockly.Arduino.MathArduino.number = function (block, name, order, fallback) {
    return Blockly.Arduino.logic.getValueBlock(block, name) &&
            Blockly.Arduino.valueToCode(block, name, order) || fallback;
};

/** The type that can hold the values of all these inputs: int, long or float. */
Blockly.Arduino.MathArduino.typeOfInputs = function (block, names) {
    return names.reduce(function (type, name) {
        return Blockly.Arduino.loops.widest(type,
                Blockly.Arduino.loops.typeOf(block.getInputTargetBlock(name)));
    }, 'int');
};

/** [code, order] of the remainder of two inputs, or of an input and a fixed number. */
Blockly.Arduino.MathArduino.remainder = function (block, name, divisor) {
    var math = Blockly.Arduino.MathArduino;
    var hasInput = !!block.getInput(divisor);
    // In C++, % works only on whole numbers.
    var isDecimal = math.typeOfInputs(block, hasInput ? [name, divisor] : [name]) == 'float';
    var order = isDecimal ? Blockly.Arduino.ORDER_NONE : Blockly.Arduino.ORDER_MULTIPLICATIVE;
    var left = math.number(block, name, order, '0');
    // Dividing by zero restarts an ESP32, so an empty divisor is 1.
    var right = hasInput ? math.number(block, divisor, order, '1') : divisor;
    return isDecimal ? ['fmod(' + left + ', ' + right + ')', Blockly.Arduino.ORDER_ATOMIC] :
            [left + ' % ' + right, Blockly.Arduino.ORDER_MULTIPLICATIVE];
};


Blockly.Arduino['math_number'] = function (block) {
    // Numeric value.
    var code = parseFloat(block.getFieldValue('NUM'));
    var order = code >= 0 ? Blockly.Arduino.ORDER_ATOMIC :
            Blockly.Arduino.ORDER_UNARY_NEGATION;
    return [code, order];
};

Blockly.Arduino['math_arithmetic'] = function (block) {
    // Basic arithmetic operators, and power.
    var OPERATORS = {
        'ADD': [' + ', Blockly.Arduino.ORDER_ADDITIVE],
        'MINUS': [' - ', Blockly.Arduino.ORDER_ADDITIVE],
        'MULTIPLY': [' * ', Blockly.Arduino.ORDER_MULTIPLICATIVE],
        'DIVIDE': [' / ', Blockly.Arduino.ORDER_MULTIPLICATIVE],
        'POWER': [null, Blockly.Arduino.ORDER_NONE]  // Handle power separately.
    };
    var mode = block.getFieldValue('OP');
    var tuple = OPERATORS[mode];
    var operator = tuple[0];
    var order = tuple[1];
    var argument0 = Blockly.Arduino.valueToCode(block, 'A', order) || '0';
    // Dividing by zero restarts an ESP32, so an empty divisor is 1.
    var argument1 = Blockly.Arduino.MathArduino.number(block, 'B', order, mode == 'DIVIDE' ? '1' : '0');
    var code;
    // Power in Arduino requires a special case since it has no operator.
    if (!operator) {
        code = 'pow(' + argument0 + ', ' + argument1 + ')';
        return [code, Blockly.Arduino.ORDER_UNARY_POSTFIX];
    }
    code = argument0 + operator + argument1;
    return [code, order];
};

Blockly.Arduino['math_single'] = function (block) {
    // Math operators with single operand.
    var operator = block.getFieldValue('OP');
    var code;
    var arg;
    if (operator === 'NEG') {
        // Negation is a special case given its different operator precedence.
        arg = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_UNARY_PREFIX) || '0';
        if (arg[0] == '-') {
            arg = ' ' + arg;
        }
        code = '-' + arg;
        return [code, Blockly.Arduino.ORDER_UNARY_PREFIX];
    }
    arg = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_NONE) || '0';
    // First, handle cases which generate values that don't need parentheses
    // wrapping the code.
    switch (operator) {
        case 'ABS':
            // millis() and some sensors give an unsigned number, which abs() refuses on ESP32.
            if (!/^-?\w+$/.test(arg) && Blockly.Arduino.MathArduino.typeOfInputs(block, ['NUM']) != 'float') {
                arg = '(long)(' + arg + ')';
            }
            code = 'abs(' + arg + ')';
            break;
        case 'ROOT':
            code = 'sqrt(' + arg + ')';
            break;
        case 'POW10':
            code = 'pow(10,' + arg + ')';
            break;
        // The blocks count in degrees, C++ in radians.
        case 'SIN':
            code = 'sin(radians(' + arg + '))';
            break;
        case 'COS':
            code = 'cos(radians(' + arg + '))';
            break;
        case 'TAN':
            code = 'tan(radians(' + arg + '))';
            break;
        default:
            throw 'Unknown math operator: ' + operator;
    }
    if (code) {
        return [code, Blockly.Arduino.ORDER_ATOMIC];
    }
    return [code, Blockly.Arduino.ORDER_MULTIPLICATIVE];
};

Blockly.Arduino['math_constant'] = function (block) {
    // Constants: PI, the Golden Ratio, sqrt(2), 1/sqrt(2).
    var CONSTANTS = {
        'PI': ['PI', Blockly.Arduino.ORDER_ATOMIC],
        'GOLDEN_RATIO':
                ['(1 + sqrt(5)) / 2', Blockly.Arduino.ORDER_MULTIPLICATIVE],
        'SQRT2': ['sqrt(2)', Blockly.Arduino.ORDER_ATOMIC],
        'SQRT1_2': ['sqrt(0.5)', Blockly.Arduino.ORDER_ATOMIC]
    };
    return CONSTANTS[block.getFieldValue('CONSTANT')];
};

Blockly.Arduino['math_number_property'] = function (block) {
    // Check if a number is even, odd, prime, whole, positive, or negative
    // or if it is divisible by certain number. Returns true or false.
    var math = Blockly.Arduino.MathArduino;
    var name = 'NUMBER_TO_CHECK';
    var property = block.getFieldValue('PROPERTY');
    if (property == 'PRIME') {
        // Prime is a special case as it is not a one-liner test.
        var isDecimal = math.typeOfInputs(block, [name]) == 'float';
        var functionName = Blockly.Arduino.provideFunction_(
                isDecimal ? 'isPrimeDecimal' : 'isPrime',
                ['bool ' + Blockly.Arduino.FUNCTION_NAME_PLACEHOLDER_ +
                            (isDecimal ? '(double number) {' : '(long n) {')].concat(
                    isDecimal ? [
                        '  long n = number;',
                        '  if (n != number) {',
                        '    return false;  // Not a whole number.',
                        '  }'] : [], [
                    '  if (n < 2) {',
                    '    return false;',
                    '  }',
                    '  // Try every number that could divide n.',
                    '  for (long x = 2; x <= n / x; x++) {',
                    '    if (n % x == 0) {',
                    '      return false;',
                    '    }',
                    '  }',
                    '  return true;',
                    '}']));
        return [functionName + '(' + math.number(block, name, Blockly.Arduino.ORDER_NONE, '0') + ')',
            Blockly.Arduino.ORDER_ATOMIC];
    }
    if (property == 'POSITIVE' || property == 'NEGATIVE') {
        return [math.number(block, name, Blockly.Arduino.ORDER_RELATIONAL, '0') +
                    (property == 'POSITIVE' ? ' > 0' : ' < 0'), Blockly.Arduino.ORDER_RELATIONAL];
    }
    var divisor = {'EVEN': '2', 'ODD': '2', 'WHOLE': '1', 'DIVISIBLE_BY': 'DIVISOR'}[property];
    var rest = math.remainder(block, name, divisor)[0];
    // The remainder of a negative odd number is -1, not 1.
    if (property == 'ODD') {
        return math.typeOfInputs(block, [name]) == 'float' ?
                ['abs(' + rest + ') == 1', Blockly.Arduino.ORDER_EQUALITY] :
                [rest + ' != 0', Blockly.Arduino.ORDER_EQUALITY];
    }
    return [rest + ' == 0', Blockly.Arduino.ORDER_EQUALITY];
};

Blockly.Arduino['math_change'] = function (block) {
    // Add to a variable in place.
    var argument0 = Blockly.Arduino.valueToCode(block, 'DELTA',
            Blockly.Arduino.ORDER_ASSIGNMENT) || '0';
    var varName = Blockly.Arduino.variableDB_.getName(
            block.getFieldValue('VAR'), Blockly.Variables.NAME_TYPE);
    var type = Blockly.Arduino.loops.typeOf(block);
    if (Blockly.Arduino.lists.isList(type)) {
        // A list is no number, so the variable starts again with this one.
        return varName + ' = ' + Blockly.Arduino.lists.valueAs(block, 'DELTA', type,
                Blockly.Arduino.ORDER_ASSIGNMENT) + ';\n';
    }
    return varName + ' += ' + argument0 + ';\n';
};

// Trigonometry functions have a single operand.
Blockly.Arduino['math_trig'] = Blockly.Arduino['math_single'];

Blockly.Arduino['math_modulo'] = function (block) {
    // Remainder computation.
    return Blockly.Arduino.MathArduino.remainder(block, 'DIVIDEND', 'DIVISOR');
};

Blockly.Arduino['math_round'] = function (block) {
    // Round, round up or round down to a whole number.
    var arg = Blockly.Arduino.valueToCode(block, 'NUM', Blockly.Arduino.ORDER_NONE) || '0';
    switch (block.getFieldValue('OP')) {
        case 'ROUNDUP':
            return ['(long)ceil(' + arg + ')', Blockly.Arduino.ORDER_UNARY_PREFIX];
        case 'ROUNDDOWN':
            return ['(long)floor(' + arg + ')', Blockly.Arduino.ORDER_UNARY_PREFIX];
    }
    return ['lround(' + arg + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['math_constrain'] = function (block) {
    // Keep a number between two limits.
    var args = ['VALUE', 'LOW', 'HIGH'].map(function (name) {
        return Blockly.Arduino.valueToCode(block, name, Blockly.Arduino.ORDER_NONE) || '0';
    });
    return ['constrain(' + args.join(', ') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/** Body of the helper function for each choice of the "... of list" block. */
Blockly.Arduino.MathArduino.LIST_FUNCTIONS = {
    'SUM': ['listSum', [
            '  TYPE sum = 0;',
            '  for (TYPE item : list) {',
            '    sum += item;',
            '  }',
            '  return sum;']],
    'MIN': ['listMin', [
            '  TYPE smallest = list[0];',
            '  for (TYPE item : list) {',
            '    if (item < smallest) {',
            '      smallest = item;',
            '    }',
            '  }',
            '  return smallest;']],
    'MAX': ['listMax', [
            '  TYPE biggest = list[0];',
            '  for (TYPE item : list) {',
            '    if (item > biggest) {',
            '      biggest = item;',
            '    }',
            '  }',
            '  return biggest;']],
    'AVERAGE': ['listAverage', [
            '  float sum = 0;',
            '  for (TYPE item : list) {',
            '    sum += item;',
            '  }',
            '  return sum / N;']],
    'MEDIAN': ['listMedian', [
            '  // Sort a copy, then take the middle.',
            '  TYPE sorted[N];',
            '  for (int i = 0; i < (int)N; i++) {',
            '    int place = i;',
            '    while (place > 0 && sorted[place - 1] > list[i]) {',
            '      sorted[place] = sorted[place - 1];',
            '      place--;',
            '    }',
            '    sorted[place] = list[i];',
            '  }',
            '  return (sorted[(N - 1) / 2] + sorted[N / 2]) / 2.0;']],
    'MODE': ['listMostCommon', [
            '  TYPE mostCommon = list[0];',
            '  int most = 0;',
            '  for (TYPE item : list) {',
            '    int times = 0;',
            '    for (TYPE other : list) {',
            '      if (other == item) {',
            '        times++;',
            '      }',
            '    }',
            '    if (times > most) {',
            '      most = times;',
            '      mostCommon = item;',
            '    }',
            '  }',
            '  return mostCommon;']],
    'STD_DEV': ['listDeviation', [
            '  float average = 0;',
            '  for (TYPE item : list) {',
            '    average += (float)item / N;',
            '  }',
            '  float sum = 0;',
            '  for (TYPE item : list) {',
            '    sum += (item - average) * (item - average);',
            '  }',
            '  return sqrt(sum / N);']],
    'RANDOM': ['listRandomItem', [
            '  return list[random(N)];']]
};

Blockly.Arduino['math_on_list'] = function (block) {
    // Sum, smallest, biggest, average... of the numbers in a list.
    var loops = Blockly.Arduino.loops;
    var items = loops.getItems(block);
    if (items && !items.length) {
        return ['0', Blockly.Arduino.ORDER_ATOMIC];
    }
    var type = loops.typeOfNumbers(block);
    if (!items) {
        // A list that can change: the List struct has the same functions.
        var lists = Blockly.Arduino.lists;
        var listType = lists.writtenTypeOfInput(block, 'LIST');
        var item = lists.itemOf(listType);
        var isNumber = /^(bool|int|long|float)$/.test(item);
        var code = lists.valueAs(block, 'LIST', isNumber ? 'List<' + type + '>' : listType,
                Blockly.Arduino.ORDER_UNARY_POSTFIX);
        return [code + (isNumber ? '' : '.' + lists.use('toNumbers') + '()') + '.' +
                    lists.use(lists.MATH[block.getFieldValue('OP')]) + '()', Blockly.Arduino.ORDER_ATOMIC];
    }
    var list = '{' + items.map(function (item) {
        if (/^(String|List<.*)$/.test(loops.typeOf(Blockly.Arduino.logic.getValueBlock(item.block, item.input)))) {
            return 'String(' + Blockly.Arduino.valueToCode(item.block, item.input,
                    Blockly.Arduino.ORDER_NONE) + ').toFloat()';
        }
        return Blockly.Arduino.MathArduino.number(item.block, item.input, Blockly.Arduino.ORDER_NONE, '0');
    }).join(', ') + '}';
    var helper = Blockly.Arduino.MathArduino.LIST_FUNCTIONS[block.getFieldValue('OP')];
    // <N> is the number of items. C++ needs it, because an array does not know its length.
    var functionName = Blockly.Arduino.provideFunction_(
            helper[0] + (type == 'float' ? 'Decimal' : ''),
            ['template <size_t N> ' + loops.typeOf(block) + ' ' +
                        Blockly.Arduino.FUNCTION_NAME_PLACEHOLDER_ + '(const TYPE (&list)[N]) {'
            ].concat(helper[1], '}').join('\n').replace(/\bTYPE\b/g, type).split('\n'));
    return [functionName + '<' + items.length + '>(' + list + ')',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['math_random_int'] = function (block) {
    // Random integer between [X] and [Y], both included.
    var argument0 = Blockly.Arduino.valueToCode(block, 'FROM',
            Blockly.Arduino.ORDER_COMMA) || '0';
    var argument1 = Blockly.Arduino.valueToCode(block, 'TO',
            Blockly.Arduino.ORDER_COMMA) || '0';
    var functionName = Blockly.Arduino.provideFunction_(
            'mathRandomInt',
            ['long ' + Blockly.Arduino.FUNCTION_NAME_PLACEHOLDER_ +
                        '(long a, long b) {',
                '  if (a > b) {',
                '    // Swap a and b to ensure a is smaller.',
                '    long c = a;',
                '    a = b;',
                '    b = c;',
                '  }',
                '  // random() never returns its second number, so add 1.',
                '  return random(a, b + 1);',
                '}']);
    var code = functionName + '(' + argument0 + ', ' + argument1 + ')';
    return [code, Blockly.Arduino.ORDER_ATOMIC];
};
