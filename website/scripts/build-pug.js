'use strict';

const upath = require('upath');
const renderPug = require('./render-pug');

const indexPath = upath.resolve(upath.dirname(__filename), '../src/pug/index.pug');

renderPug(indexPath);
renderPug(upath.resolve(upath.dirname(__filename), '../src/pug/annotation-protocol.pug'));

renderPug(upath.resolve(upath.dirname(__filename), '../src/pug/real-world-experiment.pug'));
