'use strict';
const fs = require('fs');
const upath = require('upath');
const sh = require('shelljs');

module.exports = function renderAssets() {
    const sourcePath = upath.resolve(upath.dirname(__filename), '../src/assets');
    const destPath = upath.resolve(upath.dirname(__filename), '../dist/assets');
    const publicAssets = [
        'og-strawberry-dataset.jpg',
        'strawberry-favicon.png',
        'strawberry-mascot.png',
        'TopoStrawberryLabDemo.mp4',
        'lab-demo-poster.jpg',
        'TopoStrawberryRealWorldDemo.mp4',
        'field-demo-poster.jpg',
        'dataset-annotation-overview.svg',
        'dataset-distributions.svg',
        'dataset-pointcloud.webp',
        'dataset-pointcloud-data.json',
        'dataset-summary.json',
    ];

    sh.mkdir('-p', destPath);
    const licenses = [
        ['TopoStrawberry website', upath.resolve(__dirname, '../../LICENSE')],
        ['Bootstrap', require.resolve('bootstrap/LICENSE')],
        ['Popper', require.resolve('@popperjs/core/LICENSE.md')]
    ];
    const notices = licenses.map(([name, file]) => name + '\n\n' + fs.readFileSync(file, 'utf8').trim());
    fs.writeFileSync(upath.join(destPath, '../WEBSITE_LICENSES.txt'), notices.join('\n\n') + '\n');

    fs.copyFileSync(
        upath.resolve(__dirname, '../../DATASET_LICENSE'),
        upath.join(destPath, 'DATASET_LICENSE.txt')
    );
    publicAssets.forEach((asset) => {
        sh.cp(upath.join(sourcePath, asset), destPath);
    });
};
