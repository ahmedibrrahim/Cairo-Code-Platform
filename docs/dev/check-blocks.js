/**
 * Cairo Coding Playground - block check (developer tool, not published)
 * Make Some Stuff (makesomestuff.org)
 *
 * Opens the playground in a hidden browser, puts every toolbox block of every
 * board in the workspace, one at a time, and generates its Arduino code.
 * Run it after changing a block, a generator, a toolbox or a board.
 *
 *   npm install --no-save playwright && npx playwright install chromium   (one time)
 *   node docs/dev/check-blocks.js [output folder]
 *
 * It prints the blocks whose generator fails. With an output folder it also
 * writes one sketch per block (<board>/<block>.ino), ready to compile.
 * A sketch that is generated can still be wrong: compile it to be sure.
 */
'use strict';

const fs = require('fs');
const http = require('http');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.argv[2] ? path.resolve(process.argv[2]) : null;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

function serve() {
    const server = http.createServer((req, res) => {
        let rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
        if (rel.endsWith('/')) rel += 'index.html';
        const file = path.join(ROOT, path.posix.normalize(rel));
        fs.readFile(file, (err, data) => {
            res.writeHead(err ? 404 : 200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
            res.end(err ? 'Not found' : data);
        });
    });
    return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/** Runs inside the page: code (or the error) for every block of the current toolbox. */
function generateAll() {
    const results = [];
    const visit = items => (items || []).forEach(item => {
        if (item.kind === 'category') return visit(item.contents);
        if (item.kind !== 'block') return;
        let xml = item.blockxml || '<block type="' + item.type + '"></block>';
        if (typeof xml !== 'string') xml = Blockly.Xml.domToText(xml);
        const result = { type: (xml.match(/type=['"]([^'"]+)/) || [])[1] };
        try {
            Code.workspace.clear();
            Blockly.Xml.domToWorkspace(Blockly.Xml.textToDom('<xml>' + xml + '</xml>'), Code.workspace);
            result.code = Blockly.Arduino.workspaceToCode(Code.workspace);
        } catch (e) {
            result.error = e.message;
        }
        results.push(result);
    });
    visit(Code.buildToolbox().contents);
    Code.workspace.clear();
    return results;
}

(async () => {
    const server = await serve();
    const url = 'http://127.0.0.1:' + server.address().port + '/';
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const failures = {};
    try {
        await page.goto(url);
        const boards = await page.evaluate(() => Object.keys(profile).filter(b => b !== 'none' && b !== 'default'));
        for (const board of boards) {
            await page.goto(url + '?board=' + board, { waitUntil: 'load' });
            await page.waitForFunction(() => window.Code && Code.workspace && document.readyState === 'complete');
            await page.waitForLoadState('networkidle');
            const results = await page.evaluate(generateAll);
            const seen = {};
            for (const r of results) {
                if (r.error) (failures[r.type + ': ' + r.error.trim()] = failures[r.type + ': ' + r.error.trim()] || []).push(board);
                if (!OUT || !r.code) continue;
                seen[r.type] = (seen[r.type] || 0) + 1;
                const name = r.type + (seen[r.type] > 1 ? '_' + seen[r.type] : '');
                fs.mkdirSync(path.join(OUT, board), { recursive: true });
                fs.writeFileSync(path.join(OUT, board, name + '.ino'), r.code + '\n');
            }
            console.log(board + ': ' + results.length + ' blocks, ' + results.filter(r => r.error).length + ' failed');
        }
    } finally {
        await browser.close();
        server.close();
    }
    Object.keys(failures).forEach(f => console.log('  FAIL ' + f + '  (' + failures[f].length + ' boards)'));
    process.exitCode = Object.keys(failures).length ? 1 : 0;
})().catch(err => { console.error(err); process.exit(1); });
