/**
 * Cairo Coding Playground - toolboxes for Arduino (Uno, Nano), ESP32 and ESP32-S3
 * Make Some Stuff (makesomestuff.org)
 *
 * contents[0] = Arduino, contents[1] = ESP32, contents[2] = ESP32-S3.
 * Which one is shown depends on the "toolbox" value of the board in blocklyduino/js/boards.json.
 */
var toolbox_mss_boards = {
  "kind": "categoryToolbox",
  "contents": [
    {
      "kind": "category",
      "name": "Arduino",
      "toolboxitemid": "MSS_ARDUINO",
      "level": "1",
      "levels": "1,2,3",
      "colour": "#00878F",
      "cssConfig": {
        "icon": "customIcon fas fa-microchip"
      },
      "contents": [
        {
          "kind": "category",
          "name": "Output",
          "level": "2",
          "colour": "#E5672C",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_write"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_pwm_write'><value name='VALUE'><shadow type='math_number'><field name='NUM'>128</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_led_builtin"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Input",
          "level": "2",
          "colour": "#3D7BE0",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_read"
            },
            {
              "kind": "block",
              "type": "mss_button_pressed"
            },
            {
              "kind": "block",
              "type": "mss_analog_read"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_map'><value name='VALUE'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='FROM_HIGH'><shadow type='math_number'><field name='NUM'>1023</field></shadow></value><value name='TO_HIGH'><shadow type='math_number'><field name='NUM'>255</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Serial Communication",
          "level": "2",
          "colour": "#5A6C7D",
          "contents": [
            {
              "kind": "block",
              "type": "mss_serial_begin"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_print'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_println'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_serial_available"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_line"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_number"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_char"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Servo Motor",
          "level": "2",
          "colour": "#0B93AE",
          "contents": [
            {
              "kind": "block",
              "type": "mss_servo_attach"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_servo_write'><value name='ANGLE'><shadow type='math_number'><field name='NUM'>90</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_servo_read"
            },
            {
              "kind": "block",
              "type": "mss_servo_detach"
            }
          ]
        },
        {
          "kind": "category",
          "name": "L298N Motor Driver",
          "level": "2",
          "colour": "#00968B",
          "contents": [
            {
              "kind": "block",
              "type": "mss_l298n_setup"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_drive'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_l298n_stop"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_robot'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "LED Matrix",
          "level": "2",
          "colour": "#C94A87",
          "contents": [
            {
              "kind": "block",
              "type": "mss_matrix_setup"
            },
            {
              "kind": "block",
              "type": "mss_matrix_draw"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_pixel'><value name='X'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='Y'><shadow type='math_number'><field name='NUM'>0</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_matrix_clear"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_brightness'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>8</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Ultrasonic Sensor",
          "level": "2",
          "colour": "#2B7BB9",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ultrasonic_cm"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Light Sensor (LDR)",
          "level": "2",
          "colour": "#B7791F",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ldr_percent"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_ldr_dark'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>30</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Sound Sensor (MIC)",
          "level": "2",
          "colour": "#8A55D4",
          "contents": [
            {
              "kind": "block",
              "type": "mss_sound_level"
            },
            {
              "kind": "block",
              "type": "mss_sound_detected"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Buzzer",
          "level": "2",
          "colour": "#D6457E",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_note'><value name='DURATION'><shadow type='math_number'><field name='NUM'>500</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_tone'><value name='FREQ'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_buzzer_stop"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Motion Sensor (PIR)",
          "level": "2",
          "colour": "#1E9E6A",
          "contents": [
            {
              "kind": "block",
              "type": "mss_pir"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Time",
          "level": "2",
          "colour": "#7B5BD1",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_ms'><value name='MS'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_s'><value name='S'><shadow type='math_number'><field name='NUM'>1</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_millis"
            }
          ]
        }
      ]
    },
    {
      "kind": "category",
      "name": "ESP32",
      "toolboxitemid": "MSS_ESP32",
      "level": "1",
      "levels": "1,2,3",
      "colour": "#0E6E74",
      "cssConfig": {
        "icon": "customIcon fas fa-microchip"
      },
      "contents": [
        {
          "kind": "category",
          "name": "Output",
          "level": "2",
          "colour": "#E5672C",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_write"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_pwm_write'><value name='VALUE'><shadow type='math_number'><field name='NUM'>128</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_led_builtin"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_dac_write'><value name='VALUE'><shadow type='math_number'><field name='NUM'>128</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Input",
          "level": "2",
          "colour": "#3D7BE0",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_read"
            },
            {
              "kind": "block",
              "type": "mss_button_pressed"
            },
            {
              "kind": "block",
              "type": "mss_analog_read"
            },
            {
              "kind": "block",
              "type": "mss_read_millivolts"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_map'><value name='VALUE'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='FROM_HIGH'><shadow type='math_number'><field name='NUM'>4095</field></shadow></value><value name='TO_HIGH'><shadow type='math_number'><field name='NUM'>255</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Serial Communication",
          "level": "2",
          "colour": "#5A6C7D",
          "contents": [
            {
              "kind": "block",
              "type": "mss_serial_begin"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_print'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_println'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_serial_available"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_line"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_number"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_char"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Servo Motor",
          "level": "2",
          "colour": "#0B93AE",
          "contents": [
            {
              "kind": "block",
              "type": "mss_servo_attach"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_servo_write'><value name='ANGLE'><shadow type='math_number'><field name='NUM'>90</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_servo_read"
            },
            {
              "kind": "block",
              "type": "mss_servo_detach"
            }
          ]
        },
        {
          "kind": "category",
          "name": "L298N Motor Driver",
          "level": "2",
          "colour": "#00968B",
          "contents": [
            {
              "kind": "block",
              "type": "mss_l298n_setup"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_drive'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_l298n_stop"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_robot'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "LED Matrix",
          "level": "2",
          "colour": "#C94A87",
          "contents": [
            {
              "kind": "block",
              "type": "mss_matrix_setup"
            },
            {
              "kind": "block",
              "type": "mss_matrix_draw"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_pixel'><value name='X'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='Y'><shadow type='math_number'><field name='NUM'>0</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_matrix_clear"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_brightness'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>8</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Ultrasonic Sensor",
          "level": "2",
          "colour": "#2B7BB9",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ultrasonic_cm"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Light Sensor (LDR)",
          "level": "2",
          "colour": "#B7791F",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ldr_percent"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_ldr_dark'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>30</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Sound Sensor (MIC)",
          "level": "2",
          "colour": "#8A55D4",
          "contents": [
            {
              "kind": "block",
              "type": "mss_sound_level"
            },
            {
              "kind": "block",
              "type": "mss_sound_detected"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Buzzer",
          "level": "2",
          "colour": "#D6457E",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_note'><value name='DURATION'><shadow type='math_number'><field name='NUM'>500</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_tone'><value name='FREQ'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_buzzer_stop"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Motion Sensor (PIR)",
          "level": "2",
          "colour": "#1E9E6A",
          "contents": [
            {
              "kind": "block",
              "type": "mss_pir"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Touch Sensor",
          "level": "2",
          "colour": "#0E6E74",
          "contents": [
            {
              "kind": "block",
              "type": "mss_touch_read"
            },
            {
              "kind": "block",
              "type": "mss_touch_touched"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Time",
          "level": "2",
          "colour": "#7B5BD1",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_ms'><value name='MS'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_s'><value name='S'><shadow type='math_number'><field name='NUM'>1</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_millis"
            }
          ]
        }
      ]
    },
    {
      "kind": "category",
      "name": "ESP32-S3",
      "toolboxitemid": "MSS_ESP32S3",
      "level": "1",
      "levels": "1,2,3",
      "colour": "#0E6E74",
      "cssConfig": {
        "icon": "customIcon fas fa-microchip"
      },
      "contents": [
        {
          "kind": "category",
          "name": "Output",
          "level": "2",
          "colour": "#E5672C",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_write"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_pwm_write'><value name='VALUE'><shadow type='math_number'><field name='NUM'>128</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_rgb_led"
            },
            {
              "kind": "block",
              "type": "mss_rgb_led_off"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Input",
          "level": "2",
          "colour": "#3D7BE0",
          "contents": [
            {
              "kind": "block",
              "type": "mss_digital_read"
            },
            {
              "kind": "block",
              "type": "mss_button_pressed"
            },
            {
              "kind": "block",
              "type": "mss_analog_read"
            },
            {
              "kind": "block",
              "type": "mss_read_millivolts"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_map'><value name='VALUE'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='FROM_HIGH'><shadow type='math_number'><field name='NUM'>4095</field></shadow></value><value name='TO_HIGH'><shadow type='math_number'><field name='NUM'>255</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Serial Communication",
          "level": "2",
          "colour": "#5A6C7D",
          "contents": [
            {
              "kind": "block",
              "type": "mss_serial_begin"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_print'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_serial_println'><value name='VALUE'><shadow type='text'><field name='TEXT'>Hello</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_serial_available"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_line"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_number"
            },
            {
              "kind": "block",
              "type": "mss_serial_read_char"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Servo Motor",
          "level": "2",
          "colour": "#0B93AE",
          "contents": [
            {
              "kind": "block",
              "type": "mss_servo_attach"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_servo_write'><value name='ANGLE'><shadow type='math_number'><field name='NUM'>90</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_servo_read"
            },
            {
              "kind": "block",
              "type": "mss_servo_detach"
            }
          ]
        },
        {
          "kind": "category",
          "name": "L298N Motor Driver",
          "level": "2",
          "colour": "#00968B",
          "contents": [
            {
              "kind": "block",
              "type": "mss_l298n_setup"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_drive'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_l298n_stop"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_l298n_robot'><value name='SPEED'><shadow type='math_number'><field name='NUM'>80</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "LED Matrix",
          "level": "2",
          "colour": "#C94A87",
          "contents": [
            {
              "kind": "block",
              "type": "mss_matrix_setup"
            },
            {
              "kind": "block",
              "type": "mss_matrix_draw"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_pixel'><value name='X'><shadow type='math_number'><field name='NUM'>0</field></shadow></value><value name='Y'><shadow type='math_number'><field name='NUM'>0</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_matrix_clear"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_matrix_brightness'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>8</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Ultrasonic Sensor",
          "level": "2",
          "colour": "#2B7BB9",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ultrasonic_cm"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Light Sensor (LDR)",
          "level": "2",
          "colour": "#B7791F",
          "contents": [
            {
              "kind": "block",
              "type": "mss_ldr_percent"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_ldr_dark'><value name='LEVEL'><shadow type='math_number'><field name='NUM'>30</field></shadow></value></block>"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Sound Sensor (MIC)",
          "level": "2",
          "colour": "#8A55D4",
          "contents": [
            {
              "kind": "block",
              "type": "mss_sound_level"
            },
            {
              "kind": "block",
              "type": "mss_sound_detected"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Buzzer",
          "level": "2",
          "colour": "#D6457E",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_note'><value name='DURATION'><shadow type='math_number'><field name='NUM'>500</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_buzzer_tone'><value name='FREQ'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_buzzer_stop"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Motion Sensor (PIR)",
          "level": "2",
          "colour": "#1E9E6A",
          "contents": [
            {
              "kind": "block",
              "type": "mss_pir"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Touch Sensor",
          "level": "2",
          "colour": "#0E6E74",
          "contents": [
            {
              "kind": "block",
              "type": "mss_touch_read"
            },
            {
              "kind": "block",
              "type": "mss_touch_touched"
            }
          ]
        },
        {
          "kind": "category",
          "name": "Time",
          "level": "2",
          "colour": "#7B5BD1",
          "contents": [
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_ms'><value name='MS'><shadow type='math_number'><field name='NUM'>1000</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "blockxml": "<block type='mss_wait_s'><value name='S'><shadow type='math_number'><field name='NUM'>1</field></shadow></value></block>"
            },
            {
              "kind": "block",
              "type": "mss_millis"
            }
          ]
        }
      ]
    }
  ]
};
