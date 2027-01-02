import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, renameSync, rmSync, unlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const uploads = join(root, 'uploads', 'images');
const TOKEN = 'test-token';
const OPEN = 'http://127.0.0.1:3911'; // ADMIN_TOKEN set
const CLOSED = 'http://127.0.0.1:3912'; // ADMIN_TOKEN unset
const CRASHED = 'http://127.0.0.1:3913'; // github.json missing, only its .bak left

const servers = [];
const dirs = [];
let existing;

async function start(url, adminToken, prepare = () => {}) {
    const data = mkdtempSync(join(tmpdir(), 'api-test-'));
    cpSync(join(root, 'dist', 'data'), data, { recursive: true });
    dirs.push(data);
    prepare(data);
    // Every variable the server reads is set here, so a local .env cannot leak in.
    const env = {
        ...process.env,
        PORT: new URL(url).port,
        DATA_DIR: data,
        ADMIN_TOKEN: adminToken,
        GITHUB_TOKEN: '',
    };
    const child = spawn(process.execPath, ['--require', './test/offline.cjs', 'dist/server.js'], {
        cwd: root,
        env,
        stdio: 'ignore',
    });
    servers.push(child);
    // 30 s: a busy machine can take well over 5 s to start the API.
    for (let i = 0; i < 300; i++) {
        if (await fetch(`${url}/health`).then((r) => r.ok, () => false)) return;
        await new Promise((done) => setTimeout(done, 100));
    }
    throw new Error(`server on ${url} did not start (run "npm run build" first)`);
}

before(async () => {
    await Promise.all([
        start(OPEN, TOKEN),
        start(CLOSED, ''),
        start(CRASHED, '', (data) => {
            renameSync(join(data, 'github.json'), join(data, 'github.json.bak'));
        }),
    ]);
    existing = new Set(readdirSync(uploads));
});

after(() => {
    servers.forEach((s) => s.kill());
    readdirSync(uploads)
        .filter((f) => !existing.has(f))
        .forEach((f) => unlinkSync(join(uploads, f)));
    dirs.forEach((d) => rmSync(d, { recursive: true, force: true }));
});

const upload = (base, { token, type = 'image/png', name = 'a.png', size = 10 } = {}) => {
    const body = new FormData();
    body.append('image', new Blob([new Uint8Array(size)], { type }), name);
    return fetch(`${base}/api/gallery/upload`, {
        method: 'POST',
        headers: token ? { authorization: `Bearer ${token}` } : {},
        body,
    });
};

test('read routes return the committed data', async () => {
    for (const path of ['/api/blogs', '/api/gallery', '/api/projects', '/api/github/repos']) {
        const res = await fetch(OPEN + path);
        assert.equal(res.status, 200, path);
        assert.ok((await res.json()).count > 0, `${path} is empty`);
    }
});

test('write routes are off without ADMIN_TOKEN', async () => {
    assert.equal((await upload(CLOSED, { token: TOKEN })).status, 503);
    assert.equal((await fetch(`${CLOSED}/api/github/sync`, { method: 'POST' })).status, 503);
});

test('write routes reject a missing or wrong token', async () => {
    assert.equal((await upload(OPEN)).status, 401);
    assert.equal((await upload(OPEN, { token: 'wrong' })).status, 401);
    assert.equal((await fetch(`${OPEN}/api/github/sync`, { method: 'POST' })).status, 401);
});

test('upload takes the extension from the type, not the filename', async () => {
    const res = await upload(OPEN, { token: TOKEN, name: 'evil.html' });
    assert.equal(res.status, 200);
    assert.match((await res.json()).data.img, /\.png$/);
});

test('upload rejects SVG and files over 10 MB', async () => {
    assert.equal((await upload(OPEN, { token: TOKEN, type: 'image/svg+xml' })).status, 415);
    assert.equal((await upload(OPEN, { token: TOKEN, size: 11 * 1024 * 1024 })).status, 400);
});

test('GitHub proxy only forwards repositories from the synced list', async () => {
    const { data } = await (await fetch(`${OPEN}/api/github/repos`)).json();
    const known = await fetch(`${OPEN}/api/github/repos/${data[0].name}/languages`);
    assert.equal(known.status, 200);

    // "../../user/repos?" would reach /user/repos with the server's own token.
    for (const name of ['..%2F..%2Fuser%2Frepos%3F', '..%2F..%2Fuser%3F', 'not-in-the-list']) {
        for (const tail of ['languages', 'readme']) {
            const res = await fetch(`${OPEN}/api/github/repos/${name}/${tail}`);
            assert.equal(res.status, 404, `${name}/${tail}`);
        }
    }
});

test('a failed GitHub sync is reported as a failure', async () => {
    const res = await fetch(`${OPEN}/api/github/sync`, {
        method: 'POST',
        headers: { authorization: `Bearer ${TOKEN}` },
    });
    assert.equal(res.status, 500);
    assert.equal((await res.json()).success, false);
});

test('a data file lost mid-write is restored from its backup', async () => {
    const res = await fetch(`${CRASHED}/api/github/repos`);
    assert.ok((await res.json()).count > 0);
});
