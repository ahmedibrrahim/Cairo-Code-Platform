var toolbox_cairo_robot_kit_v1 = {
    "kind": "categoryToolbox",
    "contents": [{
        "kind": "category",
        "name": "%{BKY_CAT_CAIRO_BOARD}",
        "toolboxitemid": "CairoRobotCategoryItems",
        "level": "1",
        "levels": "1,2,3",
        "colour": "#00968B",
        "cssConfig": { "icon": "customIcon fas fa-microchip" },
        "contents": [{
                "kind": "category",
                "name": "%{BKY_CAT_DC_MOTORS_CONTROL}",
                "level": "2",
                "colour": "#00968B",
                "contents": [
                    { "kind": "block", "type": "cairo_move_motor" },
                    { "kind": "block", "type": "cairo_stop_motor" }
                ]
            },
            {
                "kind": "category",
                "name": "Servo Motor",
                "level": "2",
                "colour": "#0B93AE",
                "contents": [
                    { "kind": "block", "type": "cairo_servo_rotate" }
                ]
            },
            {
                "kind": "category",
                "name": "LEDs",
                "level": "2",
                "colour": "#E5672C",
                "contents": [
                    { "kind": "block", "type": "cairo_led_module" },
                    { "kind": "block", "type": "cairo_onboard_led" }
                ]
            },
            {
                "kind": "category",
                "name": "Buzzer",
                "level": "2",
                "colour": "#D99A06",
                "contents": [
                    // The built-in buzzer on GPIO 9 (see blocks/CairoRobotKitV1/cairoRobotBlocks.js)
                    { "kind": "block", "blockxml": "<block type='cairo_buzzer_beep'><value name='TIMES'><shadow type='math_number'><field name='NUM'>2</field></shadow></value></block>" },
                    { "kind": "block", "type": "cairo_buzzer_melody" },
                    { "kind": "block", "type": "cairo_buzzer_note" },
                    { "kind": "block", "type": "cairo_buzzer_rest" },
                    { "kind": "block", "blockxml": "<block type='cairo_buzzer_tone'><value name='FREQ'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value><value name='DURATION'><shadow type='math_number'><field name='NUM'>500</field></shadow></value></block>" },
                    { "kind": "block", "blockxml": "<block type='cairo_buzzer_start'><value name='FREQ'><shadow type='math_number'><field name='NUM'>440</field></shadow></value></block>" },
                    { "kind": "block", "type": "cairo_buzzer_stop" }
                ]
            },
            {
                "kind": "category",
                "name": "Ultrasonic Sensor",
                "level": "2",
                "colour": "#3D7BE0",
                "contents": [{
                    "kind": "block",
                    "type": "cairo_ultrasonic_get"
                }]
            },
            {
                "kind": "category",
                "name": "LDR Sensor",
                "level": "2",
                "colour": "#3D7BE0",
                "contents": [{
                    "kind": "block",
                    "type": "cairo_ldr_get"
                }]
            },
            {
                "kind": "category",
                "name": "Time Control",
                "level": "2",
                "colour": "#7B5BD1",
                "contents": [{
                    "kind": "block",
                    "type": "delay_function"
                }]
            },
            {
                "kind": "category",
                "name": "Touch Display",
                "level": "2",
                "colour": "#C94A87",
                "contents": [
                    { "kind": "block", "type": "set_background_fill" },
                    { "kind": "block", "type": "update_background_fill" },
                    { "kind": "block", "type": "display_rotation" },
                    { "kind": "block", "type": "set_cursor_position" },
                    { "kind": "block", "type": "set_text_size" },
                    { "kind": "block", "type": "set_text_font" },
                    { "kind": "block", "type": "set_text_color" },
                    { "kind": "block", "type": "display_print" },
                    { "kind": "block", "type": "display_println" }
                ]
            },
            {
                "kind": "category",
                "name": "Serial Communication",
                "level": "2",
                "colour": "#5A6C7D",
                "contents": [
                    // The same blocks as the Arduino and ESP32 boards (blocks/mss/mss_blocks.js).
                    // Programs saved with the old "Serial Monitor" print blocks still open and work.
                    { "kind": "block", "type": "mss_serial_begin" },
                    { "kind": "block", "blockxml": "<block type='mss_serial_print'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>" },
                    { "kind": "block", "blockxml": "<block type='mss_serial_println'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>" },
                    { "kind": "block", "type": "mss_serial_available" },
                    { "kind": "block", "type": "mss_serial_read_line" },
                    { "kind": "block", "type": "mss_serial_read_number" },
                    { "kind": "block", "type": "mss_serial_read_char" }
                ]
            }
        ]
    }]
};