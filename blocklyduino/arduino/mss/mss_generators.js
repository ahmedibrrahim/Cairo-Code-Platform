/**
 * Cairo Coding Playground - Arduino C code for the Arduino / ESP32 / ESP32-S3 blocks
 * Make Some Stuff (makesomestuff.org)
 *
 * The same block can write different code for each board family. MSS.kind()
 * (defined in blocklyduino/blocks/mss/mss_blocks.js) returns 'arduino', 'esp32'
 * or 'esp32s3' for the board that is selected.
 *
 * Conventions:
 *  - Blocks that "set up" something (servo, L298N, matrix, serial speed) write
 *    their code into setup(), wherever they are placed.
 *  - Helper functions go above setup(), once, keyed by name.
 *
 * Libraries the compile server needs:
 *  - Arduino boards: "Servo"           (arduino-cli lib install Servo)
 *  - ESP32 boards:   "ESP32Servo"      (arduino-cli lib install ESP32Servo)
 *  Everything else uses only the board's built-in functions.
 */
'use strict';

var MSSGen = {
    val: function (block, name, fallback) {
        return Blockly.Arduino.valueToCode(block, name, Blockly.Arduino.ORDER_NONE) || fallback;
    },
    pinMode: function (pin, mode) {
        Blockly.Arduino.setups_['mss_pinmode_' + pin + '_' + mode] = 'pinMode(' + pin + ', ' + mode + ');';
    },
    serial: function () {
        if (!Blockly.Arduino.setups_['mss_serial_begin'])
            Blockly.Arduino.setups_['mss_serial_begin'] = 'Serial.begin(115200);';
    }
};

/* ------------------------------------------------------------------ */
/* Output                                                               */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_digital_write'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'OUTPUT');
    return 'digitalWrite(' + pin + ', ' + block.getFieldValue('STATE') + ');\n';
};

Blockly.Arduino['mss_pwm_write'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'OUTPUT');
    return 'analogWrite(' + pin + ', constrain(' + MSSGen.val(block, 'VALUE', '0') + ', 0, 255));\n';
};

Blockly.Arduino['mss_led_builtin'] = function (block) {
    var state = block.getFieldValue('STATE');
    if (MSS.isEsp()) {
        Blockly.Arduino.definitions_['mss_onboard_led'] = 'const int ONBOARD_LED = 2;  // the blue LED on most ESP32 boards';
        MSSGen.pinMode('ONBOARD_LED', 'OUTPUT');
        return 'digitalWrite(ONBOARD_LED, ' + state + ');\n';
    }
    MSSGen.pinMode('LED_BUILTIN', 'OUTPUT');
    return 'digitalWrite(LED_BUILTIN, ' + state + ');\n';
};

MSSGen.rgbHelper = function () {
    Blockly.Arduino.definitions_['mss_rgb_helper'] =
        '// Onboard RGB LED (ESP32-S3)\n' +
        'void setOnboardRgb(uint8_t pin, uint8_t r, uint8_t g, uint8_t b) {\n' +
        '#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3\n' +
        '  rgbLedWrite(pin, r, g, b);\n' +
        '#else\n' +
        '  neopixelWrite(pin, r, g, b);\n' +
        '#endif\n' +
        '}\n';
};

Blockly.Arduino['mss_rgb_led'] = function (block) {
    MSSGen.rgbHelper();
    var hex = (block.getFieldValue('COLOUR') || '#000000').replace('#', '');
    var r = parseInt(hex.substr(0, 2), 16), g = parseInt(hex.substr(2, 2), 16), b = parseInt(hex.substr(4, 2), 16);
    return 'setOnboardRgb(' + block.getFieldValue('PIN') + ', ' + r + ', ' + g + ', ' + b + ');\n';
};

Blockly.Arduino['mss_rgb_led_off'] = function (block) {
    MSSGen.rgbHelper();
    return 'setOnboardRgb(' + block.getFieldValue('PIN') + ', 0, 0, 0);\n';
};

Blockly.Arduino['mss_dac_write'] = function (block) {
    return 'dacWrite(' + block.getFieldValue('PIN') + ', constrain(' + MSSGen.val(block, 'VALUE', '0') + ', 0, 255));\n';
};

/* ------------------------------------------------------------------ */
/* Input                                                                */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_digital_read'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'INPUT');
    return ['digitalRead(' + pin + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_button_pressed'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'INPUT_PULLUP');
    return ['(digitalRead(' + pin + ') == LOW)', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_analog_read'] = function (block) {
    return ['analogRead(' + block.getFieldValue('PIN') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_read_millivolts'] = function (block) {
    return ['analogReadMilliVolts(' + block.getFieldValue('PIN') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_map'] = function (block) {
    return ['map(' + MSSGen.val(block, 'VALUE', '0') + ', 0, ' + MSSGen.val(block, 'FROM_HIGH', String(MSS.adcMax())) +
        ', 0, ' + MSSGen.val(block, 'TO_HIGH', '255') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Serial communication                                                 */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_serial_begin'] = function (block) {
    Blockly.Arduino.setups_['mss_serial_begin'] = 'Serial.begin(' + block.getFieldValue('BAUD') + ');';
    return '';
};

Blockly.Arduino['mss_serial_print'] = function (block) {
    MSSGen.serial();
    return 'Serial.print(' + MSSGen.val(block, 'VALUE', '""') + ');\n';
};

Blockly.Arduino['mss_serial_println'] = function (block) {
    MSSGen.serial();
    return 'Serial.println(' + MSSGen.val(block, 'VALUE', '""') + ');\n';
};

Blockly.Arduino['mss_serial_available'] = function () {
    MSSGen.serial();
    return ['(Serial.available() > 0)', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_serial_read_line'] = function () {
    MSSGen.serial();
    Blockly.Arduino.definitions_['mss_serial_read_line'] =
        '// Reads one line sent from the Serial Monitor\n' +
        'String serialReadLine() {\n' +
        '  String text = Serial.readStringUntil(\'\\n\');\n' +
        '  text.trim();\n' +
        '  return text;\n' +
        '}\n';
    return ['serialReadLine()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_serial_read_number'] = function () {
    MSSGen.serial();
    return ['Serial.parseInt()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_serial_read_char'] = function () {
    MSSGen.serial();
    return ['String((char)Serial.read())', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Servo motor                                                          */
/*   Arduino: <Servo.h>   ESP32 / ESP32-S3: <ESP32Servo.h>              */
/* ------------------------------------------------------------------ */
MSSGen.servo = function (block) {
    var name = 'servo_' + block.getFieldValue('SERVO');
    Blockly.Arduino.includes_['mss_servo'] = MSS.isEsp() ? '#include <ESP32Servo.h>' : '#include <Servo.h>';
    Blockly.Arduino.definitions_['mss_' + name] = 'Servo ' + name + ';';
    return name;
};

Blockly.Arduino['mss_servo_attach'] = function (block) {
    var name = MSSGen.servo(block), pin = block.getFieldValue('PIN');
    Blockly.Arduino.setups_['mss_attach_' + name] = MSS.isEsp()
        ? name + '.setPeriodHertz(50);\n  ' + name + '.attach(' + pin + ', 500, 2400);'
        : name + '.attach(' + pin + ');';
    return '';
};

Blockly.Arduino['mss_servo_write'] = function (block) {
    var name = MSSGen.servo(block);
    return name + '.write(constrain(' + MSSGen.val(block, 'ANGLE', '90') + ', 0, 180));\n';
};

Blockly.Arduino['mss_servo_read'] = function (block) {
    return [MSSGen.servo(block) + '.read()', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_servo_detach'] = function (block) {
    return MSSGen.servo(block) + '.detach();\n';
};

/* ------------------------------------------------------------------ */
/* L298N motor driver                                                   */
/* ------------------------------------------------------------------ */
MSSGen.L298N_DEFAULTS = {
    arduino: { A: ['5', '7', '8'], B: ['6', '9', '4'] },
    esp32: { A: ['25', '26', '27'], B: ['14', '32', '33'] },
    esp32s3: { A: ['4', '5', '6'], B: ['7', '15', '16'] }
};

MSSGen.l298n = function (motor) {
    Blockly.Arduino.definitions_['mss_l298n_helper'] =
        '// L298N motor driver. dir: 1 = forward, -1 = backward, 0 = stop\n' +
        'void l298nDrive(int enPin, int in1Pin, int in2Pin, int dir, int speedPercent) {\n' +
        '  speedPercent = constrain(speedPercent, 0, 100);\n' +
        '  digitalWrite(in1Pin, dir > 0 ? HIGH : LOW);\n' +
        '  digitalWrite(in2Pin, dir < 0 ? HIGH : LOW);\n' +
        '  analogWrite(enPin, dir == 0 ? 0 : map(speedPercent, 0, 100, 0, 255));\n' +
        '}\n';
    // Pins from the setup block, or sensible defaults if there is none.
    var key = 'mss_l298n_pins_' + motor;
    if (!Blockly.Arduino.definitions_[key]) {
        var d = MSSGen.L298N_DEFAULTS[MSS.kind()][motor];
        MSSGen.l298nPins(motor, d[0], d[1], d[2]);
    }
    return 'MOTOR_' + motor + '_EN, MOTOR_' + motor + '_IN1, MOTOR_' + motor + '_IN2';
};

MSSGen.l298nPins = function (motor, en, in1, in2) {
    Blockly.Arduino.definitions_['mss_l298n_pins_' + motor] =
        'const int MOTOR_' + motor + '_EN = ' + en + ';\n' +
        'const int MOTOR_' + motor + '_IN1 = ' + in1 + ';\n' +
        'const int MOTOR_' + motor + '_IN2 = ' + in2 + ';';
    Blockly.Arduino.setups_['mss_l298n_setup_' + motor] =
        'pinMode(MOTOR_' + motor + '_EN, OUTPUT);\n  pinMode(MOTOR_' + motor + '_IN1, OUTPUT);\n  pinMode(MOTOR_' + motor + '_IN2, OUTPUT);';
};

Blockly.Arduino['mss_l298n_setup'] = function (block) {
    var motor = block.getFieldValue('MOTOR');
    MSSGen.l298nPins(motor, block.getFieldValue('EN'), block.getFieldValue('IN1'), block.getFieldValue('IN2'));
    MSSGen.l298n(motor);
    return '';
};

Blockly.Arduino['mss_l298n_drive'] = function (block) {
    var pins = MSSGen.l298n(block.getFieldValue('MOTOR'));
    return 'l298nDrive(' + pins + ', ' + block.getFieldValue('DIR') + ', ' + MSSGen.val(block, 'SPEED', '100') + ');\n';
};

Blockly.Arduino['mss_l298n_stop'] = function (block) {
    var which = block.getFieldValue('MOTOR'), code = '';
    if (which !== 'B') code += 'l298nDrive(' + MSSGen.l298n('A') + ', 0, 0);\n';
    if (which !== 'A') code += 'l298nDrive(' + MSSGen.l298n('B') + ', 0, 0);\n';
    return code;
};

Blockly.Arduino['mss_l298n_robot'] = function (block) {
    var a = MSSGen.l298n('A'), b = MSSGen.l298n('B');
    var speed = MSSGen.val(block, 'SPEED', '100');
    var dirs = { FORWARD: ['1', '1'], BACKWARD: ['-1', '-1'], LEFT: ['-1', '1'], RIGHT: ['1', '-1'] }[block.getFieldValue('MOVE')];
    return 'l298nDrive(' + a + ', ' + dirs[0] + ', ' + speed + ');  // left wheel\n' +
        'l298nDrive(' + b + ', ' + dirs[1] + ', ' + speed + ');  // right wheel\n';
};

/* ------------------------------------------------------------------ */
/* LED matrix (8x8, MAX7219). Built-in driver: no library needed.       */
/* ------------------------------------------------------------------ */
MSSGen.MATRIX_DEFAULTS = { arduino: ['12', '10', '11'], esp32: ['23', '5', '18'], esp32s3: ['11', '10', '12'] };

MSSGen.matrix = function () {
    if (!Blockly.Arduino.definitions_['mss_matrix_pins']) {
        var d = MSSGen.MATRIX_DEFAULTS[MSS.kind()];
        MSSGen.matrixPins(d[0], d[1], d[2]);
    }
    Blockly.Arduino.definitions_['mss_matrix_helper'] =
        '// 8x8 LED matrix with a MAX7219 chip\n' +
        'byte matrixRows[8];\n' +
        'void matrixSend(byte reg, byte data) {\n' +
        '  digitalWrite(MATRIX_CS, LOW);\n' +
        '  shiftOut(MATRIX_DIN, MATRIX_CLK, MSBFIRST, reg);\n' +
        '  shiftOut(MATRIX_DIN, MATRIX_CLK, MSBFIRST, data);\n' +
        '  digitalWrite(MATRIX_CS, HIGH);\n' +
        '}\n' +
        'void matrixShow() {\n' +
        '  for (byte row = 0; row < 8; row++) matrixSend(row + 1, matrixRows[row]);\n' +
        '}\n' +
        'void matrixBegin() {\n' +
        '  pinMode(MATRIX_DIN, OUTPUT);\n' +
        '  pinMode(MATRIX_CS, OUTPUT);\n' +
        '  pinMode(MATRIX_CLK, OUTPUT);\n' +
        '  digitalWrite(MATRIX_CS, HIGH);\n' +
        '  matrixSend(0x0F, 0);  // display test off\n' +
        '  matrixSend(0x09, 0);  // no digit decoding\n' +
        '  matrixSend(0x0B, 7);  // use all 8 rows\n' +
        '  matrixSend(0x0A, 8);  // medium brightness\n' +
        '  matrixSend(0x0C, 1);  // wake up\n' +
        '  for (byte row = 0; row < 8; row++) matrixRows[row] = 0;\n' +
        '  matrixShow();\n' +
        '}\n' +
        'void matrixDraw(const byte image[8]) {\n' +
        '  for (byte row = 0; row < 8; row++) matrixRows[row] = image[row];\n' +
        '  matrixShow();\n' +
        '}\n' +
        'void matrixPixel(int x, int y, bool on) {\n' +
        '  if (x < 0 || x > 7 || y < 0 || y > 7) return;\n' +
        '  if (on) matrixRows[y] |= (0x80 >> x);\n' +
        '  else matrixRows[y] &= ~(0x80 >> x);\n' +
        '  matrixShow();\n' +
        '}\n' +
        'void matrixClear() {\n' +
        '  for (byte row = 0; row < 8; row++) matrixRows[row] = 0;\n' +
        '  matrixShow();\n' +
        '}\n' +
        'void matrixBrightness(int level) {\n' +
        '  matrixSend(0x0A, constrain(level, 0, 15));\n' +
        '}\n';
    Blockly.Arduino.setups_['mss_matrix_begin'] = 'matrixBegin();';
};

MSSGen.matrixPins = function (din, cs, clk) {
    Blockly.Arduino.definitions_['mss_matrix_pins'] =
        'const int MATRIX_DIN = ' + din + ';\n' +
        'const int MATRIX_CS = ' + cs + ';\n' +
        'const int MATRIX_CLK = ' + clk + ';';
};

Blockly.Arduino['mss_matrix_setup'] = function (block) {
    MSSGen.matrixPins(block.getFieldValue('DIN'), block.getFieldValue('CS'), block.getFieldValue('CLK'));
    MSSGen.matrix();
    return '';
};

Blockly.Arduino['mss_matrix_draw'] = function (block) {
    MSSGen.matrix();
    var bytes = [], picture = [];
    for (var r = 0; r < 8; r++) {
        var value = 0, line = '';
        for (var c = 0; c < 8; c++) {
            var on = block.getFieldValue('P' + r + c) === 'TRUE';
            if (on) value |= (0x80 >> c);
            line += on ? '#' : '.';
        }
        bytes.push('0x' + ('0' + value.toString(16).toUpperCase()).slice(-2));
        picture.push(line);
    }
    var name = 'matrixImage_' + bytes.map(function (b) { return b.slice(2); }).join('');
    Blockly.Arduino.definitions_['mss_' + name] =
        'const byte ' + name + '[8] = {\n  ' + bytes.map(function (b, i) { return b + ',  // ' + picture[i]; }).join('\n  ').replace(/,(\s+\/\/[^\n]*)$/, ' $1') + '\n};';
    return 'matrixDraw(' + name + ');\n';
};

Blockly.Arduino['mss_matrix_pixel'] = function (block) {
    MSSGen.matrix();
    return 'matrixPixel(' + MSSGen.val(block, 'X', '0') + ', ' + MSSGen.val(block, 'Y', '0') + ', ' + block.getFieldValue('STATE') + ');\n';
};

Blockly.Arduino['mss_matrix_clear'] = function () {
    MSSGen.matrix();
    return 'matrixClear();\n';
};

Blockly.Arduino['mss_matrix_brightness'] = function (block) {
    MSSGen.matrix();
    return 'matrixBrightness(' + MSSGen.val(block, 'LEVEL', '8') + ');\n';
};

/* ------------------------------------------------------------------ */
/* Ultrasonic sensor (HC-SR04)                                          */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_ultrasonic_cm'] = function (block) {
    Blockly.Arduino.definitions_['mss_ultrasonic'] =
        '// HC-SR04 ultrasonic sensor: distance in cm (400 = nothing near)\n' +
        'long measureDistanceCm(int trigPin, int echoPin) {\n' +
        '  pinMode(trigPin, OUTPUT);\n' +
        '  pinMode(echoPin, INPUT);\n' +
        '  digitalWrite(trigPin, LOW);\n' +
        '  delayMicroseconds(2);\n' +
        '  digitalWrite(trigPin, HIGH);\n' +
        '  delayMicroseconds(10);\n' +
        '  digitalWrite(trigPin, LOW);\n' +
        '  long duration = pulseIn(echoPin, HIGH, 30000);  // give up after 30 ms (about 5 m)\n' +
        '  return duration / 58;\n' +
        '}\n' +
        'long readDistanceCm(int trigPin, int echoPin) {\n' +
        '  long distance = measureDistanceCm(trigPin, echoPin);\n' +
        '  if (distance == 0) {  // no echo: let the sensor finish, then try once more\n' +
        '    delay(30);\n' +
        '    distance = measureDistanceCm(trigPin, echoPin);\n' +
        '  }\n' +
        '  if (distance == 0) {  // still no echo: nothing near\n' +
        '    distance = 400;\n' +
        '  }\n' +
        '  return distance;\n' +
        '}\n';
    return ['readDistanceCm(' + block.getFieldValue('TRIG') + ', ' + block.getFieldValue('ECHO') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Light sensor (LDR)                                                   */
/* ------------------------------------------------------------------ */
MSSGen.light = function () {
    Blockly.Arduino.definitions_['mss_light'] =
        '// Light sensor (LDR): 0 % = dark, 100 % = bright\n' +
        'int readLightPercent(int pin) {\n' +
        '  return map(analogRead(pin), 0, ' + MSS.adcMax() + ', 0, 100);\n' +
        '}\n';
};

Blockly.Arduino['mss_ldr_percent'] = function (block) {
    MSSGen.light();
    return ['readLightPercent(' + block.getFieldValue('PIN') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_ldr_dark'] = function (block) {
    MSSGen.light();
    return ['(readLightPercent(' + block.getFieldValue('PIN') + ') < ' + MSSGen.val(block, 'LEVEL', '30') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Sound sensor                                                         */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_sound_level'] = function (block) {
    Blockly.Arduino.definitions_['mss_sound'] =
        '// Sound sensor: how loud it is over 50 ms, 0 % = quiet\n' +
        'int readSoundLevel(int pin) {\n' +
        '  int lowest = ' + MSS.adcMax() + ', highest = 0;\n' +
        '  unsigned long start = millis();\n' +
        '  while (millis() - start < 50) {\n' +
        '    int sample = analogRead(pin);\n' +
        '    if (sample < lowest) lowest = sample;\n' +
        '    if (sample > highest) highest = sample;\n' +
        '  }\n' +
        '  return map(highest - lowest, 0, ' + MSS.adcMax() + ', 0, 100);\n' +
        '}\n';
    return ['readSoundLevel(' + block.getFieldValue('PIN') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_sound_detected'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'INPUT');
    return ['(digitalRead(' + pin + ') == HIGH)', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Buzzer                                                               */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_buzzer_note'] = function (block) {
    var pin = block.getFieldValue('PIN'), ms = MSSGen.val(block, 'DURATION', '500');
    return 'tone(' + pin + ', ' + block.getFieldValue('NOTE') + ', ' + ms + ');\ndelay(' + ms + ');\n';
};

Blockly.Arduino['mss_buzzer_tone'] = function (block) {
    return 'tone(' + block.getFieldValue('PIN') + ', ' + MSSGen.val(block, 'FREQ', '1000') + ');\n';
};

Blockly.Arduino['mss_buzzer_stop'] = function (block) {
    return 'noTone(' + block.getFieldValue('PIN') + ');\n';
};

/* ------------------------------------------------------------------ */
/* Motion sensor (PIR)                                                  */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_pir'] = function (block) {
    var pin = block.getFieldValue('PIN');
    MSSGen.pinMode(pin, 'INPUT');
    return ['(digitalRead(' + pin + ') == HIGH)', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Touch sensor (ESP32: value goes down when touched; S3: goes up)      */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_touch_read'] = function (block) {
    return ['touchRead(' + block.getFieldValue('PIN') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

Blockly.Arduino['mss_touch_touched'] = function (block) {
    var op = MSS.kind() === 'esp32s3' ? ' > ' : ' < ';
    return ['(touchRead(' + block.getFieldValue('PIN') + ')' + op + block.getFieldValue('LIMIT') + ')', Blockly.Arduino.ORDER_ATOMIC];
};

/* ------------------------------------------------------------------ */
/* Time                                                                 */
/* ------------------------------------------------------------------ */
Blockly.Arduino['mss_wait_ms'] = function (block) {
    return 'delay(' + MSSGen.val(block, 'MS', '1000') + ');\n';
};

Blockly.Arduino['mss_wait_s'] = function (block) {
    return 'delay((' + MSSGen.val(block, 'S', '1') + ') * 1000);\n';
};

Blockly.Arduino['mss_millis'] = function () {
    return ['millis()', Blockly.Arduino.ORDER_ATOMIC];
};
