/**
 * Cairo Coding Playground - "About & Help" window content
 * Make Some Stuff (makesomestuff.org)
 *
 * Edit the HTML below to change what the Help window shows.
 * It is used for every interface language.
 */
'use strict';

var CAIRO_HELP_HTML =
    '<div class="cairo-help">' +

    // ---------- Hero ----------
    '<div class="ch-hero">' +
    '  <img src="./blocklyduino/media/MSS_Small_Logo.png" alt="Make Some Stuff logo" />' +
    '  <div>' +
    '    <div class="ch-title">Cairo Coding Playground</div>' +
    '    <div class="ch-by">by <a href="https://makesomestuff.org" target="_blank" rel="noopener">Make Some Stuff</a></div>' +
    '  </div>' +
    '</div>' +
    '<p class="ch-lead">Block-based programming for the <b>Cairo Robot Kit</b>, ESP32 and Arduino boards. ' +
    'Snap blocks together, watch the Arduino code appear, and upload it to your robot with one click.</p>' +

    // ---------- Get started ----------
    '<h3>Get started</h3>' +
    '<ol class="ch-steps">' +
    '  <li><b>List Boards</b>: pick your kit or board.</li>' +
    '  <li><b>List COM Port</b>: pick the USB port your board is plugged into.</li>' +
    '  <li>Drag blocks from the toolbox on the left into the workspace.</li>' +
    '  <li><b>Verify Code</b> to check that your program compiles.</li>' +
    '  <li><b>Upload</b> to send it to your board, then open the <b>Serial Monitor</b> to see its messages.</li>' +
    '</ol>' +
    '<p class="ch-note">Verify, Upload and the Serial Monitor need the free <a href="https://github.com/ahmedibrrahim/Cairo-Code-Agent/releases/latest" target="_blank" rel="noopener">Cairo Code Agent</a> app running on your computer. Watch each step in the progress bar and the output panel under the code.</p>' +

    // ---------- What's new ----------
    '<h3>What Make Some Stuff added</h3>' +
    '<div class="ch-grid">' +
    '  <div class="ch-card"><b>Cairo Robot Kit blocks</b><span>Motors, servo, LEDs, ultrasonic and light sensors, touch display and serial printing.</span></div>' +
    '  <div class="ch-card"><b>One-click Verify &amp; Upload</b><span>Compile and flash your program straight from the browser, powered by the Arduino CLI.</span></div>' +
    '  <div class="ch-card"><b>Board families</b><span>Cairo Kits, ESP32 (ESP32-S3, ESP32) and Arduino (Uno, Nano), each with full details.</span></div>' +
    '  <div class="ch-card"><b>Live serial monitor</b><span>See what your robot prints, in real time.</span></div>' +
    '  <div class="ch-card"><b>A brand-new interface</b><span>The Make Some Stuff look: rounded blocks, a labelled toolbar and clear status.</span></div>' +
    '  <div class="ch-card"><b>Clear feedback</b><span>Friendly messages tell you when something worked, or what to fix.</span></div>' +
    '</div>' +

    // ---------- Tips ----------
    '<h3>Handy tips</h3>' +
    '<ul class="ch-tips">' +
    '  <li>Save your work with <b>Save as Cairo Code file</b> in the menu, and open it again with <b>Load Cairo Code file</b>.</li>' +
    '  <li>The code panel is <b>READ-ONLY</b> by default. Flip its switch to <b>EDITING</b> to type in it (your typing is replaced when blocks change).</li>' +
    '  <li>Press <kbd>Shift</kbd> + <kbd>Ctrl</kbd> + <kbd>K</kbd> to move around the blocks with the keyboard.</li>' +
    '</ul>' +

    // ---------- Links ----------
    '<div class="ch-links">' +
    '  <a href="https://makesomestuff.org" target="_blank" rel="noopener">makesomestuff.org</a>' +
    '  <a href="https://github.com/ahmedibrrahim/Cairo-Code-Platform/issues" target="_blank" rel="noopener">Report a problem</a>' +
    '  <a href="https://github.com/ahmedibrrahim/Cairo-Code-Platform" target="_blank" rel="noopener">Source code</a>' +
    '</div>' +

    // ---------- Credits ----------
    '<h3>Credits</h3>' +
    '<p class="ch-credits">Cairo Coding Playground is built on the open-source ' +
    '<a href="https://github.com/BlocklyDuino/BlocklyDuino-v2" target="_blank" rel="noopener">BlocklyDuino v2</a> by Sébastien Canet (' +
    '<a href="https://www.libreduc.cc" target="_blank" rel="noopener">Libreduc</a>), which grew from the original ' +
    '<a href="https://github.com/BlocklyDuino/BlocklyDuino" target="_blank" rel="noopener">BlocklyDuino</a> by Fred Lin. ' +
    'It is powered by Google\'s <a href="https://developers.google.com/blockly" target="_blank" rel="noopener">Blockly</a>, the ' +
    '<a href="https://github.com/arduino/arduino-cli" target="_blank" rel="noopener">Arduino CLI</a> and the ' +
    '<a href="https://ace.c9.io/" target="_blank" rel="noopener">Ace</a> code editor. Thank you all.</p>' +
    '<p class="ch-footer">Developed with ❤️ by Make Some Stuff · GNU GPL v3</p>' +

    '</div>';
