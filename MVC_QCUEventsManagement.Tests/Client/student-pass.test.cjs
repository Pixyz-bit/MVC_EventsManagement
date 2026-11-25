const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../../MVC_QCUEventsManagement/wwwroot/js/student/student-pass.js'), 'utf8');

function fixture(exportPng) {
    const attributes = new Map(), events = {};
    const error = { hidden: true }, pass = {}, qr = { dataset: { reference: 'TCK-3593-02811' }, getContext: () => ({ fillRect() {}, drawImage() {} }) };
    let nativeDownloads = 0, exports = 0;
    const link = {
        href: '#',
        get download() { return attributes.get('download'); },
        set download(value) { attributes.set('download', value); },
        hasAttribute(name) { return attributes.has(name); },
        setAttribute(name, value) { attributes.set(name, value); },
        removeAttribute(name) { attributes.delete(name); },
        addEventListener(name, handler) { events[name] = handler; },
        click() {
            let prevented = false;
            const result = events.click({ preventDefault() { prevented = true; } });
            if (!prevented) nativeDownloads++;
            return result;
        }
    };
    const document = { fonts: { ready: Promise.resolve() }, createElement: () => ({ querySelector: () => ({}) }),
        getElementById: id => ({ qrCanvas: qr, btnDownloadPass: link, passDownloadError: error, boardingPassElement: pass })[id] };
    function QRCode() {} QRCode.CorrectLevel = { M: 0 };
    vm.runInNewContext(source, { document, QRCode, htmlToImage: { toPng: (...args) => { exports++; return exportPng(...args); } } });
    return { link, error, pass, exports: () => exports, downloads: () => nativeDownloads, attributes };
}

test('the real exported PNG remains on the native download link and is reused', async () => {
    const f = fixture(async (element, options) => { assert.equal(element, f.pass); assert.equal(options.pixelRatio, 2); return 'data:image/png;base64,exported-pass'; });
    await f.link.click();
    assert.equal(f.link.href, 'data:image/png;base64,exported-pass');
    assert.equal(f.link.download, 'TCK-3593-02811.png');
    assert.equal(f.downloads(), 1);
    await f.link.click();
    assert.equal(f.exports(), 1);
    assert.equal(f.downloads(), 2);
    assert.equal(f.attributes.has('aria-disabled'), false);
});

test('overlapping clicks produce one export; a failed export can be retried', async () => {
    let rejectExport;
    const f = fixture(() => new Promise((_, reject) => { rejectExport = reject; }));
    const first = f.link.click();
    await Promise.resolve();
    await f.link.click();
    assert.equal(f.exports(), 1);
    rejectExport(new Error('Image export unavailable'));
    await first;
    assert.equal(f.error.hidden, false);
    assert.equal(f.link.hasAttribute('download'), false);
    assert.equal(f.attributes.has('aria-disabled'), false);
    const retry = f.link.click();
    await new Promise(setImmediate);
    assert.equal(f.exports(), 2);
    rejectExport(new Error('Still unavailable'));
    await retry;
});
