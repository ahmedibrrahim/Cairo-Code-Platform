/**
 * @license
 * Copyright 2020 Sébastien CANET
 * SPDX-License-Identifier: BSD-3-Clause
 */

/**
 * @fileoverview Generating Arduino code for list blocks.
 * @author scanet@libreduc.cc (Sébastien CANET)
 */
 
'use strict';

goog.provide('Blockly.Arduino.lists');

goog.require('Blockly.Arduino');

// C++ has no list that can grow, so a program with lists gets its own: the
// struct below. Only the functions that the program uses are written.
Blockly.Arduino.addReservedWords('List');

/* ------------------------------------------------------------------ */
/* The List struct                                                      */
/* ------------------------------------------------------------------ */

/** The part of the struct that every program with a list needs. */
Blockly.Arduino.lists.STRUCT = [
    '// A list that can grow and shrink. Place 1 is the first item, -1 is the last.',
    'template <typename T> struct List {',
    '  T *items = NULL;',
    '  int count = 0;',
    '  int room = 0;  // How many items fit before the list must grow.',
    '',
    '  List() {}',
    '  List(const List &other) {',
    '    for (const T &item : other) {',
    '      add(item);',
    '    }',
    '  }',
    '  ~List() {',
    '    delete[] items;',
    '  }',
    '  List &operator=(List other) {',
    '    T *oldItems = items;',
    '    items = other.items;',
    '    count = other.count;',
    '    room = other.room;',
    '    other.items = oldItems;',
    '    return *this;',
    '  }',
    '  T *begin() const {',
    '    return items;',
    '  }',
    '  T *end() const {',
    '    return items + count;',
    '  }',
    '  int length() const {',
    '    return count;',
    '  }',
    '  bool grow(int size) {',
    '    T *bigger = new (std::nothrow) T[size]();',
    '    if (bigger == NULL) {',
    '      return false;  // The memory is full.',
    '    }',
    '    for (int i = 0; i < count; i++) {',
    '      bigger[i] = items[i];',
    '    }',
    '    delete[] items;',
    '    items = bigger;',
    '    room = size;',
    '    return true;',
    '  }',
    '  void add(T item) {',
    '    if (count < room || grow(count * 2 + 4)) {',
    '      items[count] = item;',
    '      count++;',
    '    }',
    '  }',
    '  String join(String separator) const {',
    '    String text = "";',
    '    for (int i = 0; i < count; i++) {',
    '      if (i > 0) {',
    '        text += separator;',
    '      }',
    '      text += String(items[i]);',
    '    }',
    '    return text;',
    '  }',
    '  operator String() const {',
    '    return join(", ");',
    '  }'
];

/** Functions of the struct that are written only when a program uses them. */
Blockly.Arduino.lists.METHODS = {
    'convert': [
        '// A copy with another type of items.',
        'template <typename U> List(const List<U> &other) {',
        '  for (const U &item : other) {',
        '    add((T)item);',
        '  }',
        '}'],
    'fromValue': [
        '// A list with one item.',
        'template <typename U> explicit List(const U &value) {',
        '  add((T)value);',
        '}'],
    'of': [
        'template <typename... Items> static List of(Items... values) {',
        '  List list;',
        '  T all[] = {(T)values...};',
        '  for (const T &item : all) {',
        '    list.add(item);',
        '  }',
        '  return list;',
        '}'],
    'repeat': [
        'static List repeat(T item, int times) {',
        '  List list;',
        '  for (int i = 0; i < times; i++) {',
        '    list.add(item);',
        '  }',
        '  return list;',
        '}'],
    'split': [
        'static List split(String text, String separator) {',
        '  List parts;',
        '  int from = 0;',
        '  if (separator.length() == 0) {',
        '    // Nothing to split at: every letter is an item.',
        '    for (; from < (int)text.length(); from++) {',
        '      parts.add(text.substring(from, from + 1));',
        '    }',
        '    return parts;',
        '  }',
        '  int to = text.indexOf(separator);',
        '  while (to >= 0) {',
        '    parts.add(text.substring(from, to));',
        '    from = to + separator.length();',
        '    to = text.indexOf(separator, from);',
        '  }',
        '  parts.add(text.substring(from));',
        '  return parts;',
        '}'],
    'indexAt': [
        '// Where a place is in the memory, or -1 when the list has no such place.',
        'int indexAt(int place) const {',
        '  int index = place < 0 ? count + place : place - 1;',
        '  return index >= 0 && index < count ? index : -1;',
        '}'],
    'get': [
        'T get(int place) const {',
        '  int index = indexAt(place);',
        '  return index < 0 ? T() : items[index];',
        '}'],
    'getRandom': [
        'T getRandom() const {',
        '  return count == 0 ? T() : items[random(count)];',
        '}'],
    'set': [
        'void set(int place, T item) {',
        '  // Make the list longer when the place is after the end.',
        '  if (place > room && !grow(place)) {',
        '    return;',
        '  }',
        '  while (count < place) {',
        '    add(T());',
        '  }',
        '  int index = indexAt(place);',
        '  if (index >= 0) {',
        '    items[index] = item;',
        '  }',
        '}'],
    'insert': [
        'void insert(int place, T item) {',
        '  int oldCount = count;',
        '  int index = place < 0 ? count + place : place - 1;',
        '  index = constrain(index, 0, oldCount);',
        '  add(item);',
        '  if (count > oldCount) {',
        '    for (int i = oldCount; i > index; i--) {',
        '      items[i] = items[i - 1];',
        '    }',
        '    items[index] = item;',
        '  }',
        '}'],
    'remove': [
        'void remove(int place) {',
        '  int index = indexAt(place);',
        '  if (index < 0) {',
        '    return;',
        '  }',
        '  count--;',
        '  for (int i = index; i < count; i++) {',
        '    items[i] = items[i + 1];',
        '  }',
        '  items[count] = T();',
        '}'],
    'take': [
        '// Get an item and remove it from the list.',
        'T take(int place) {',
        '  T item = get(place);',
        '  remove(place);',
        '  return item;',
        '}'],
    'equals': [
        'bool operator==(const List &other) const {',
        '  return String(*this) == String(other);',
        '}'],
    'find': [
        '// The place of an item, or 0 when it is not in the list.',
        'int find(T item) const {',
        '  for (int i = 0; i < count; i++) {',
        '    if (items[i] == item) {',
        '      return i + 1;',
        '    }',
        '  }',
        '  return 0;',
        '}'],
    'findLast': [
        '// The last place of an item, or 0 when it is not in the list.',
        'int findLast(T item) const {',
        '  for (int i = count; i > 0; i--) {',
        '    if (items[i - 1] == item) {',
        '      return i;',
        '    }',
        '  }',
        '  return 0;',
        '}'],
    'part': [
        'List part(int from, int to) const {',
        '  List list;',
        '  from = from < 0 ? count + from : from - 1;',
        '  to = to < 0 ? count + to : to - 1;',
        '  for (int i = max(from, 0); i <= to && i < count; i++) {',
        '    list.add(items[i]);',
        '  }',
        '  return list;',
        '}'],
    'reversed': [
        'List reversed() const {',
        '  List list;',
        '  for (int i = count - 1; i >= 0; i--) {',
        '    list.add(items[i]);',
        '  }',
        '  return list;',
        '}'],
    'toNumbers': [
        'List<float> toNumbers() const {',
        '  List<float> numbers;',
        '  for (const T &item : *this) {',
        '    numbers.add(String(item).toFloat());',
        '  }',
        '  return numbers;',
        '}'],
    'lowerCase': [
        'static String lowerCase(String text) {',
        '  text.toLowerCase();',
        '  return text;',
        '}']
};

/** Functions that another function calls. */
Blockly.Arduino.lists.NEEDS = {
    'get': ['indexAt'], 'set': ['indexAt'], 'remove': ['indexAt'], 'take': ['get', 'remove'],
    'sortedUpNoCase': ['lowerCase'], 'sortedDownNoCase': ['lowerCase']
};

// Sorting: the same function for each order and each way to compare.
(function () {
    var KEYS = {'': '#', 'AsNumbers': '#.toFloat()', 'AsText': 'String(#)', 'NoCase': 'lowerCase(#)'};
    Object.keys(KEYS).forEach(function (name) {
        ['Up', 'Down'].forEach(function (direction) {
            var keyOf = function (item) {
                return KEYS[name].replace('#', item);
            };
            Blockly.Arduino.lists.METHODS['sorted' + direction + name] = [
                'List sorted' + direction + name + '() const {',
                '  List list = *this;',
                '  for (int i = 1; i < list.count; i++) {',
                '    T item = list.items[i];',
                '    int place = i;',
                '    while (place > 0 && ' + keyOf('list.items[place - 1]') +
                        (direction == 'Up' ? ' > ' : ' < ') + keyOf('item') + ') {',
                '      list.items[place] = list.items[place - 1];',
                '      place--;',
                '    }',
                '    list.items[place] = item;',
                '  }',
                '  return list;',
                '}'];
        });
    });
})();

/** Name of the function in the struct for each choice of the Math block "... of list". */
Blockly.Arduino.lists.MATH = {
    'SUM': 'sum', 'MIN': 'smallest', 'MAX': 'biggest', 'AVERAGE': 'average', 'MEDIAN': 'median',
    'MODE': 'mostCommon', 'STD_DEV': 'deviation', 'RANDOM': 'getRandom'
};

/** Put a function in the struct of this program, and give its name back. */
Blockly.Arduino.lists.use = function (name) {
    var lists = Blockly.Arduino.lists;
    (lists.NEEDS[name] || []).forEach(lists.use);
    lists.used_[name] = true;
    return name;
};

/** The struct with every function that this program uses. */
Blockly.Arduino.lists.getStruct = function () {
    var lists = Blockly.Arduino.lists;
    var lines = lists.STRUCT;
    Object.keys(lists.METHODS).forEach(function (name) {
        if (lists.used_[name]) {
            lines = lines.concat(lists.METHODS[name].map(function (line) {
                return '  ' + line;
            }));
        }
    });
    Object.keys(lists.MATH).forEach(function (operator) {
        var name = lists.MATH[operator];
        if (lists.used_[name] && !lists.METHODS[name]) {
            // The same steps as the Math helper for an array that never changes.
            lines = lines.concat(
                    '  ' + (/^(AVERAGE|MEDIAN|STD_DEV)$/.test(operator) ? 'float ' : 'T ') + name + '() const {',
                    '    if (count == 0) {',
                    '      return 0;',
                    '    }',
                    Blockly.Arduino.MathArduino.LIST_FUNCTIONS[operator][1].map(function (line) {
                        return '  ' + line.replace(/\bTYPE\b/g, 'T').replace(/\bN\b/g, 'count')
                                .replace(/\(int\)count/g, 'count')
                                .replace(/: list\)/g, ': *this)').replace(/\blist\[/g, 'items[');
                    }),
                    '  }');
        }
    });
    return lines.concat('};\n').join('\n');
};

/* ------------------------------------------------------------------ */
/* Types: 'List<int>', 'List<String>'... and 'List<>' for not known yet */
/* ------------------------------------------------------------------ */

/** True for the type of a list. */
Blockly.Arduino.lists.isList = function (type) {
    return /^List</.test(type);
};

/** Type of the items in a list with this type. */
Blockly.Arduino.lists.itemOf = function (type) {
    return type.slice(5, -1);
};

/** Type of a list with these items. Lists in lists stop at three: deeper ones become text. */
Blockly.Arduino.lists.listOf = function (item) {
    return 'List<' + (/^(List<){3}/.test(item) ? 'List<List<String>>' : item) + '>';
};

/** The type of list that can hold both: a list and a list, or a list and one value. */
Blockly.Arduino.lists.widest = function (a, b) {
    var lists = Blockly.Arduino.lists;
    var itemA = lists.isList(a) ? lists.itemOf(a) : a;
    var itemB = lists.isList(b) ? lists.itemOf(b) : b;
    return lists.listOf(itemA && itemB ? Blockly.Arduino.loops.widest(itemA, itemB) : itemA || itemB);
};

/** A type that C++ accepts: a list that nothing tells the type of holds numbers. */
Blockly.Arduino.lists.known = function (type) {
    return type.replace(/<>/g, '<int>');
};

/** Type of the list in an input. One value counts as a list of one item. */
Blockly.Arduino.lists.typeOfInput = function (block, name) {
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    return Blockly.Arduino.lists.widest('List<>', value ? Blockly.Arduino.loops.typeOf(value) : 'List<>');
};

/** Type that a list block gives, as far as the block itself and the blocks in it show. */
Blockly.Arduino.lists.typeOf = function (block) {
    var lists = Blockly.Arduino.lists;
    switch (block.type) {
        case 'lists_create_with':
        case 'lists_repeat':
            return block.inputList.reduce(function (type, input) {
                var value = /^(ADD\d+|ITEM)$/.test(input.name) &&
                        Blockly.Arduino.logic.getValueBlock(block, input.name);
                return value ? lists.widest(type, lists.listOf(Blockly.Arduino.loops.typeOf(value))) : type;
            }, 'List<>');
        case 'lists_getSublist':
        case 'lists_sort':
        case 'lists_reverse':
            return lists.typeOfInput(block, 'LIST');
        case 'lists_split':
            return block.getFieldValue('MODE') == 'SPLIT' ? 'List<String>' : 'String';
        case 'lists_getIndex':
            return lists.typeInPlace(block,
                    lists.itemOf(lists.known(lists.writtenTypeOfInput(block, 'VALUE'))));
    }
    return 'List<>';
};

/** Type of list that the place of a list block asks for, or 'List<>'. */
Blockly.Arduino.lists.wantedType = function (block) {
    var lists = Blockly.Arduino.lists;
    var target = block.outputConnection && block.outputConnection.targetConnection;
    var parent = target && target.getSourceBlock();
    var type = 'List<>';
    switch (parent && parent.type) {
        case 'variables_set':
            type = Blockly.Arduino.loops.typeOf(parent);
            break;
        case 'lists_getSublist':
        case 'lists_sort':
        case 'lists_reverse':
            return lists.wantedType(parent);
        case 'logic_ternary':
            return lists.writtenType(parent);
        case 'lists_create_with':
        case 'lists_repeat':
            type = lists.itemOf(lists.writtenType(parent));
            break;
        case 'procedures_defreturn':
        case 'procedures_ifreturn':
            var around = Blockly.Arduino.procedures.getAround(parent);
            type = around ? Blockly.Arduino.procedures.typesOf(around).result : type;
            break;
        case 'procedures_callreturn':
        case 'procedures_callnoreturn':
            var definition = Blockly.Arduino.procedures.getDefinition(parent);
            var place = Number(parent.getInputWithBlock(block).name.slice(3));
            type = definition && Blockly.Arduino.procedures.typesOf(definition).parameters[place] || type;
            break;
    }
    return lists.isList(type) ? type : 'List<>';
};

/** Type of the C++ code that a list block writes. */
Blockly.Arduino.lists.writtenType = function (block) {
    var lists = Blockly.Arduino.lists;
    var type = Blockly.Arduino.loops.typeOf(block);
    if (!lists.isList(type)) {
        return type;
    }
    if (/^lists_(getSublist|sort|reverse)$/.test(block.type)) {
        type = lists.writtenTypeOfInput(block, 'LIST');
    } else if (/^(lists_(create_empty|create_with|repeat)|logic_ternary)$/.test(block.type)) {
        type = lists.widest(type, lists.wantedType(block));
    }
    return lists.known(type);
};

/** Type of the C++ code for the list in an input. */
Blockly.Arduino.lists.writtenTypeOfInput = function (block, name) {
    var lists = Blockly.Arduino.lists;
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    return !value ? lists.known(/^lists_(getSublist|sort|reverse)$/.test(block.type) ?
            lists.wantedType(block) : 'List<>') :
            lists.known(lists.widest('List<>', lists.writtenType(value)));
};

/* ------------------------------------------------------------------ */
/* Code                                                                 */
/* ------------------------------------------------------------------ */

/** Code of an input as a list of the given type. One value becomes a list of one item. */
Blockly.Arduino.lists.valueAs = function (block, name, type, order) {
    var lists = Blockly.Arduino.lists;
    var value = Blockly.Arduino.logic.getValueBlock(block, name);
    type = lists.known(type);
    if (!value) {
        return type + '()';
    }
    var written = lists.writtenType(value);
    if (!lists.isList(written)) {
        return type + '::' + lists.use('of') + '(' + Blockly.Arduino.logic.valueAs(
                block, name, lists.itemOf(type), Blockly.Arduino.ORDER_NONE) + ')';
    }
    var code = Blockly.Arduino.valueToCode(block, name,
            written == type ? order : Blockly.Arduino.ORDER_NONE);
    if (!code) {
        return type + '()';
    }
    if (written == type) {
        return code;
    }
    lists.use('convert');
    if (type.split('List<').length > written.split('List<').length) {
        // From a list of values to a list of lists.
        lists.use('fromValue');
    }
    return type + '(' + code + ')';
};

/**
 * The type a value must have where its block is plugged in. An item of a list
 * or a variable can go anywhere, but "12" must become 12 before doing math.
 */
Blockly.Arduino.lists.typeInPlace = function (block, type) {
    var target = block.outputConnection && block.outputConnection.targetConnection;
    var check = target && target.getCheck();
    var accepts = function (name) {
        return check.indexOf(name) != -1;
    };
    if (!check || accepts('Array')) {
        return type;
    }
    if (accepts('String') || accepts('Colour')) {
        return 'String';
    }
    if (type != 'String' && !Blockly.Arduino.lists.isList(type)) {
        return type;
    }
    if (accepts('Number') || accepts('int') || accepts('float')) {
        return type == 'String' ? 'float' : 'int';
    }
    return accepts('Boolean') ? 'bool' : type;
};

/** [code, order] of a value, changed from one type to the other. */
Blockly.Arduino.lists.convert = function (code, order, from, to) {
    var isText = from == 'String';
    if (from == to || !(isText || to == 'String' || Blockly.Arduino.lists.isList(from))) {
        return [code, order];
    }
    if (to == 'String') {
        return ['String(' + code + ')', Blockly.Arduino.ORDER_ATOMIC];
    }
    if (order > Blockly.Arduino.ORDER_UNARY_POSTFIX) {
        code = '(' + code + ')';
    }
    if (to == 'bool') {
        return [code + '.length() > 0', Blockly.Arduino.ORDER_RELATIONAL];
    }
    return [code + (isText ? '.toFloat()' : '.length()'), Blockly.Arduino.ORDER_ATOMIC];
};

/** An item's place for the List functions: 1 is the first item, -1 the last. */
Blockly.Arduino.lists.place = function (block, list, where, input) {
    if (where != 'RANDOM') {
        return Blockly.Arduino.texts.place(block, where, input);
    }
    // Only a variable can be used twice. Changing another list changes a copy.
    return /^[A-Za-z_]\w*$/.test(list) ? 'random(' + list + '.length()) + 1' : '1';
};

/* ------------------------------------------------------------------ */
/* Blocks                                                               */
/* ------------------------------------------------------------------ */

Blockly.Arduino['lists_create_empty'] = function (block) {
    // Create an empty list.
    return [Blockly.Arduino.lists.writtenType(block) + '()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_create_with'] = function (block) {
    // Create a list with any number of elements of any type.
    var lists = Blockly.Arduino.lists;
    var type = lists.writtenType(block);
    if (!block.itemCount_) {
        return [type + '()', Blockly.Arduino.ORDER_ATOMIC];
    }
    var elements = [];
    for (var i = 0; i < block.itemCount_; i++) {
        elements.push(Blockly.Arduino.logic.valueAs(block, 'ADD' + i, lists.itemOf(type),
                Blockly.Arduino.ORDER_NONE));
    }
    return [type + '::' + lists.use('of') + '(' + elements.join(', ') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_repeat'] = function (block) {
    // Create a list with one element repeated.
    var lists = Blockly.Arduino.lists;
    var type = lists.writtenType(block);
    var element = Blockly.Arduino.logic.valueAs(block, 'ITEM', lists.itemOf(type), Blockly.Arduino.ORDER_NONE);
    var times = Blockly.Arduino.MathArduino.number(block, 'NUM', Blockly.Arduino.ORDER_NONE, '0');
    return [type + '::' + lists.use('repeat') + '(' + element + ', ' + times + ')', Blockly.Arduino.ORDER_ATOMIC];
};

// "length of" and "is empty" take a text or a list, the same as in the Text category.
Blockly.Arduino['lists_length'] = function (block) {
    return Blockly.Arduino['text_length'](block);
};

Blockly.Arduino['lists_isEmpty'] = function (block) {
    return Blockly.Arduino['text_isEmpty'](block);
};

Blockly.Arduino['lists_indexOf'] = function (block) {
    // Find an item in the list. Not found gives 0.
    var lists = Blockly.Arduino.lists;
    var item = Blockly.Arduino.logic.getValueBlock(block, 'FIND');
    var type = lists.writtenTypeOfInput(block, 'VALUE');
    if (item) {
        // Look for 2.5 in a list of decimals, or it would find 2.
        type = lists.known(lists.widest(type, lists.listOf(Blockly.Arduino.loops.typeOf(item))));
    }
    if (lists.isList(lists.itemOf(type))) {
        lists.use('equals');
    }
    return [lists.valueAs(block, 'VALUE', type, Blockly.Arduino.ORDER_UNARY_POSTFIX) + '.' +
                lists.use(block.getFieldValue('END') == 'FIRST' ? 'find' : 'findLast') + '(' +
                Blockly.Arduino.logic.valueAs(block, 'FIND', lists.itemOf(type), Blockly.Arduino.ORDER_NONE) + ')',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_getIndex'] = function (block) {
    // Get or remove the item at a place.
    // Note: Until January 2013 this block did not have MODE or WHERE inputs.
    var lists = Blockly.Arduino.lists;
    var mode = block.getFieldValue('MODE') || 'GET';
    var where = block.getFieldValue('WHERE') || 'FROM_START';
    var type = lists.writtenTypeOfInput(block, 'VALUE');
    var list = lists.valueAs(block, 'VALUE', type, Blockly.Arduino.ORDER_UNARY_POSTFIX);
    var place = lists.place(block, list, where, 'AT');
    if (mode == 'REMOVE') {
        return list + '.' + lists.use('remove') + '(' + place + ');\n';
    }
    var code = where == 'RANDOM' && place == '1' ? list + '.' + lists.use('getRandom') + '()' :
            list + '.' + lists.use(mode == 'GET' ? 'get' : 'take') + '(' + place + ')';
    return lists.convert(code, Blockly.Arduino.ORDER_ATOMIC, lists.itemOf(type),
            lists.typeInPlace(block, lists.itemOf(type)));
};

Blockly.Arduino['lists_setIndex'] = function (block) {
    // Set the item at a place, or insert one there.
    // Note: Until February 2013 this block did not have MODE or WHERE inputs.
    var lists = Blockly.Arduino.lists;
    var where = block.getFieldValue('WHERE') || 'FROM_START';
    var isInsert = block.getFieldValue('MODE') == 'INSERT';
    var item = Blockly.Arduino.logic.getValueBlock(block, 'TO');
    var type = lists.writtenTypeOfInput(block, 'LIST');
    if (item) {
        type = lists.known(lists.widest(type, lists.listOf(Blockly.Arduino.loops.typeOf(item))));
    }
    var list = lists.valueAs(block, 'LIST', type, Blockly.Arduino.ORDER_UNARY_POSTFIX);
    var value = Blockly.Arduino.logic.valueAs(block, 'TO', lists.itemOf(type), Blockly.Arduino.ORDER_NONE);
    if (isInsert && where == 'LAST') {
        return list + '.add(' + value + ');\n';
    }
    return list + '.' + lists.use(isInsert ? 'insert' : 'set') + '(' +
            lists.place(block, list, where, 'AT') + ', ' + value + ');\n';
};

Blockly.Arduino['lists_getSublist'] = function (block) {
    // A copy of a part of the list.
    var lists = Blockly.Arduino.lists;
    var list = lists.valueAs(block, 'LIST', lists.writtenType(block), Blockly.Arduino.ORDER_UNARY_POSTFIX);
    return [list + '.' + lists.use('part') + '(' +
                Blockly.Arduino.texts.place(block, block.getFieldValue('WHERE1'), 'AT1') + ', ' +
                Blockly.Arduino.texts.place(block, block.getFieldValue('WHERE2'), 'AT2') + ')',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_sort'] = function (block) {
    // A sorted copy of the list.
    var lists = Blockly.Arduino.lists;
    var type = lists.writtenType(block);
    var list = lists.valueAs(block, 'LIST', type, Blockly.Arduino.ORDER_UNARY_POSTFIX);
    if (lists.isList(lists.itemOf(type))) {
        // Lists have no order, so a list of lists stays as it is.
        return [list, Blockly.Arduino.ORDER_ATOMIC];
    }
    var isText = lists.itemOf(type) == 'String';
    var compare = {
        'NUMERIC': isText ? 'AsNumbers' : '',
        'TEXT': isText ? '' : 'AsText',
        'IGNORE_CASE': isText ? 'NoCase' : 'AsText'
    }[block.getFieldValue('TYPE')];
    return [list + '.' + lists.use('sorted' +
                (block.getFieldValue('DIRECTION') == '1' ? 'Up' : 'Down') + compare) + '()',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_split'] = function (block) {
    // Split text into a list, or join a list into text.
    var lists = Blockly.Arduino.lists;
    var delimiter = Blockly.Arduino.texts.argument(block, 'DELIM');
    if (block.getFieldValue('MODE') == 'SPLIT') {
        return ['List<String>::' + lists.use('split') + '(' +
                    Blockly.Arduino.texts.argument(block, 'INPUT') + ', ' + delimiter + ')',
            Blockly.Arduino.ORDER_ATOMIC];
    }
    return [lists.valueAs(block, 'INPUT', lists.writtenTypeOfInput(block, 'INPUT'),
                Blockly.Arduino.ORDER_UNARY_POSTFIX) + '.join(' + delimiter + ')',
        Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['lists_reverse'] = function (block) {
    // A copy of the list in the opposite order.
    var lists = Blockly.Arduino.lists;
    return [lists.valueAs(block, 'LIST', lists.writtenType(block), Blockly.Arduino.ORDER_UNARY_POSTFIX) +
                '.' + lists.use('reversed') + '()', Blockly.Arduino.ORDER_ATOMIC];
};
