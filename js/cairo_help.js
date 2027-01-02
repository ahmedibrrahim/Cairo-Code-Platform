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
    '    <div class="ch-title">Cairo Coding Playground <span class="ch-beta">Beta</span></div>' +
    '    <div class="ch-by">by <a href="https://makesomestuff.org" target="_blank" rel="noopener">Make Some Stuff</a></div>' +
    '  </div>' +
    '</div>' +
    '<p class="ch-lead">Block-based programming for the <b>Cairo Robot Kit</b>, ESP32 and Arduino boards. ' +
    'Snap blocks together, watch the Arduino code appear, and upload it to your robot with one click.</p>' +
    '<p class="ch-note">This is a <b>beta</b> version: it works, and we are still improving it, so you may find small problems. ' +
    'Please tell us with <b>Report a problem</b> below.</p>' +

    // ---------- Connect to your board (Cairo Code Agent) ----------
    // The online playground needs the agent app; inside the app it's already there.
    (location.protocol === 'cairo-app:'
        ? '<h3 id="ch-agent">Connect to your board</h3>' +
          '<p class="ch-note">You are using the playground inside <b>Cairo Code Agent</b>, so it is already connected. Just plug in your kit or board with a USB cable.</p>'
        : '<h3 id="ch-agent">Connect to your board: start Cairo Code Agent</h3>' +
          '<p class="ch-lead">Browsers can\'t talk to USB boards by themselves. The free <b>Cairo Code Agent</b> app does it for the playground. ' +
          'You can build with blocks without it, but you need it to <b>Verify</b>, <b>Upload</b> and use the <b>Serial Monitor</b>.</p>' +
          '<ol class="ch-steps">' +
          '  <li><b>Download</b> <a href="https://github.com/ahmedibrrahim/Cairo-Code-Agent/releases" target="_blank" rel="noopener" id="ch-download">Cairo Code Agent</a> for Windows, macOS or Linux, and install it.</li>' +
          '  <li><b>Open it.</b> The first time, it sets up the board tools (a few minutes, needs the internet).</li>' +
          '  <li><b>Leave it running.</b> It waits in the menu bar (Mac) or the system tray (Windows), no window needed.</li>' +
          '  <li>Use <b>Google Chrome</b> or <b>Microsoft Edge</b>. If the browser asks to let this site connect to apps or devices on your computer, choose <b>Allow</b>.</li>' +
          '  <li><b>Plug in</b> your kit with a USB cable. The playground finds it and picks the board and port.</li>' +
          '</ol>' +
          '<p class="ch-note">Not connecting? Make sure the app is open, then reload this page. Safari can\'t connect to apps on your computer. In Brave, set <b>Localhost access</b> to <b>Allow</b> in the site settings.</p>') +

    // ---------- Get started ----------
    '<h3>Get started</h3>' +
    '<ol class="ch-steps">' +
    '  <li><b>List Boards</b>: pick your kit or board.</li>' +
    '  <li><b>List COM Port</b>: pick the USB port your board is plugged into.</li>' +
    '  <li>Drag blocks from the toolbox on the left into the workspace.</li>' +
    '  <li><b>Verify Code</b> to check that your program compiles.</li>' +
    '  <li><b>Upload</b> to send it to your board, then open the <b>Serial Monitor</b> to see its messages.</li>' +
    '</ol>' +
    '<p class="ch-note">Watch each step in the progress bar and the output panel under the code.</p>' +

    // ---------- What's new ----------
    '<h3>What Make Some Stuff added</h3>' +
    '<div class="ch-grid">' +
    '  <div class="ch-card"><b>Cairo Robot Kit blocks</b><span>Motors, servo, LEDs, ultrasonic and light sensors, touch display, buzzer and serial communication.</span></div>' +
    '  <div class="ch-card"><b>One-click Verify &amp; Upload</b><span>Compile and flash your program straight from the browser, powered by the Arduino CLI.</span></div>' +
    '  <div class="ch-card"><b>Board families</b><span>Cairo Kits, ESP32 (ESP32-S3, ESP32) and Arduino (Uno, Nano), each with full details.</span></div>' +
    '  <div class="ch-card"><b>Serial monitor &amp; plotter</b><span>See what your robot prints, or turn its numbers into live line, bar, gauge and X-Y graphs. Choose the speed, clear and save.</span></div>' +
    '  <div class="ch-card"><b>Board detection</b><span>Plug in your kit and List COM Port finds it, picks its port and suggests the right board.</span></div>' +
    '  <div class="ch-card"><b>A brand-new interface</b><span>The Make Some Stuff look: rounded blocks, a labelled toolbar and clear status.</span></div>' +
    '  <div class="ch-card"><b>Clear feedback</b><span>Friendly messages tell you when something worked, or what to fix.</span></div>' +
    '</div>' +

    // ---------- Tips ----------
    '<h3>Handy tips</h3>' +
    '<ul class="ch-tips">' +
    '  <li>Your program is saved in this browser by itself. To keep it for good, or to move it to another computer, use <b>Save as Cairo Code file</b> in the menu, and open it again with <b>Load Cairo Code file</b>.</li>' +
    '  <li>The code panel is <b>READ-ONLY</b> by default. Flip its switch to <b>EDITING</b> to type in it: <b>Verify</b> and <b>Upload</b> then use what you typed. Blocks can\'t read your typing. To go back to the blocks, flip the switch again.</li>' +
    '  <li>Press <kbd>Shift</kbd> + <kbd>Ctrl</kbd> + <kbd>K</kbd> to move around the blocks with the keyboard.</li>' +
    '  <li>For the <b>Plotter</b>, print one line per reading, like <code>temp:23.5,light:512</code> or just <code>23.5 512</code>.</li>' +
    '  <li>The Serial Monitor speed must match <code>Serial.begin()</code> in your program (115200 for the Cairo kit).</li>' +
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
    // ---------- Disclaimer ----------
    '<h3>Use at your own risk</h3>' +
    '<p class="ch-disclaimer">Cairo Coding Playground and Cairo Code Agent are free beta software, provided “as is”, without any warranty. ' +
    'Make Some Stuff is not responsible for any damage or loss that may come from using them, including damage to computers, boards, ' +
    'robots or other hardware, lost work or data, or injury. Children should build and power electronics with an adult, and everyone ' +
    'should follow the safety instructions of every part they use (batteries, motors, chargers). By using this software you accept these terms. ' +
    'The full terms are in the GNU General Public License v3 (sections 15 and 16).</p>' +
    '<p class="ch-footer">Developed with ❤️ by Make Some Stuff · GNU GPL v3</p>' +

    '</div>';
