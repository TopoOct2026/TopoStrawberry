'use strict';
const autoprefixer = require('autoprefixer');
const fs = require('fs');
const upath = require('upath');
const postcss = require('postcss');
const sass = require('sass');
const sh = require('shelljs');

const stylesPath = upath.resolve(__dirname, '../src/scss/styles.scss');
const destPath = upath.resolve(upath.dirname(__filename), '../dist/css/styles.css');

module.exports = function renderSCSS() {
    
    const results = sass.renderSync({
        file: stylesPath,
        includePaths: [
            upath.resolve(upath.dirname(__filename), '../node_modules')
        ],
        outputStyle: 'compressed',
    });

    const destPathDirname = upath.dirname(destPath);
    if (!sh.test('-e', destPathDirname)) {
        sh.mkdir('-p', destPathDirname);
    }

    postcss([ autoprefixer ]).process(results.css, {from: 'styles.css', to: 'styles.css'}).then(result => {
        result.warnings().forEach(warn => {
            console.warn(warn.toString())
        })
        result.root.walkComments(comment => comment.remove());
        fs.writeFileSync(destPath, result.root.toString());
    })

};

