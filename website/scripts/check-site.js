'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../dist');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const site = new URL('https://topooct2026.github.io/TopoStrawberry/');
const pages = new Map(fs.readdirSync(root).filter(f => f.endsWith('.html')).map(f => [f, read(f)]));
const home = pages.get('index.html');
const demoPage = 'real-world-experiment.html';
assert(pages.get(demoPage)?.includes('href="index.html#experiment"'), 'Missing demonstration page or return link');
let checked = 0;

for (const [file, html] of pages) {
    if (file !== 'index.html' && file !== demoPage) {
        assert(home.includes('href="' + file + '"'), 'Unlinked page: ' + file);
    }
    for (const [, value] of html.matchAll(/\b(?:href|src|poster|data-source)="([^"]+)"/g)) {
        const url = new URL(value, new URL(file, site));
        if (url.origin !== site.origin) continue;
        assert(url.pathname.startsWith(site.pathname), 'Invalid project path: ' + value);
        const target = decodeURIComponent(url.pathname.slice(site.pathname.length)) || 'index.html';
        assert(fs.existsSync(path.join(root, target)), 'Missing resource: ' + target);
        if (url.hash && pages.has(target)) {
            const id = decodeURIComponent(url.hash.slice(1));
            assert(pages.get(target).includes('id="' + id + '"'), 'Unknown anchor: ' + value);
        }
        checked++;
    }
}

const summary = JSON.parse(read('assets/dataset-summary.json'));
const cloud = JSON.parse(read('assets/dataset-pointcloud-data.json'));
assert(cloud.point_count > 0);
assert.equal(cloud.positions.length, cloud.point_count * 3);
assert.equal(cloud.colors.length, cloud.positions.length);
assert.equal(read('assets/DATASET_LICENSE.txt'), fs.readFileSync(path.resolve(__dirname, '../../DATASET_LICENSE'), 'utf8'));
assert.equal(summary.license, 'CC BY-NC 4.0');
assert.equal(summary.license_url, 'https://creativecommons.org/licenses/by-nc/4.0/');
assert.equal(summary.repository_url, 'https://huggingface.co/datasets/TopoOct2026/TopoStrawberry-RGBD');
assert.equal(new URL(summary.google_drive_url).origin, 'https://drive.google.com');
const baidu = new URL(summary.baidu_url);
assert.equal(baidu.origin, 'https://pan.baidu.com');
assert(baidu.searchParams.has('pwd'), 'Missing Baidu share parameter');
for (const url of [summary.license_url, summary.repository_url, summary.google_drive_url, summary.baidu_url]) {
    assert(home.includes('href="' + url.replaceAll('&', '&amp;') + '"'), 'Missing link: ' + url);
}

const sum = values => values.reduce((a, b) => a + b, 0);
const splits = Object.values(summary.splits);
const counts = summary.distributions;
const points = summary.total_annotations * summary.keypoint_order.length;
assert.equal(sum(splits.map(s => s.images)), summary.total_images);
assert.equal(sum(splits.map(s => s.annotations)), summary.total_annotations);
assert.equal(sum(splits.map(s => s.capture_groups)), summary.total_capture_groups);
assert.equal(sum(Object.values(counts.maturity)), summary.total_annotations);
assert.equal(sum(Object.values(counts.occlusion)), summary.total_annotations);
assert.equal(sum(Object.values(counts.keypoint_visibility)), points);
assert.equal(sum(Object.values(counts.file_extension)), summary.overall.total_files);

const chart = read('assets/dataset-distributions.svg');
for (const n of [summary.total_images, summary.total_annotations, points]) {
    const value = n.toLocaleString('en-US');
    assert(home.includes(value) && chart.includes(value), 'Inconsistent dataset count: ' + value);
}
console.log('Checked ' + checked + ' local references across ' + pages.size + ' pages.');
