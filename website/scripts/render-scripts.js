'use strict';
const fs = require('node:fs');
const path = require('node:path');

module.exports = function renderScripts() {
    const dest = path.resolve(__dirname, '../dist/js');
    fs.cpSync(path.resolve(__dirname, '../src/js'), dest, { recursive: true });

    const bundle = 'bootstrap.bundle.min.js';
    const source = require.resolve('bootstrap/dist/js/' + bundle);
    const code = fs.readFileSync(source, 'utf8')
        .replace(/^\/\*![\s\S]*?\*\/\s*/, '')
        .replace(/^\/\/# sourceMappingURL=[^\r\n]*\s*$/m, '');
    fs.writeFileSync(path.join(dest, bundle), code);
};
