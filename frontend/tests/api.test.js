// Žetonų atnaujinimo patikrinimai be tikro serverio (Node.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { api, getTokens, saveLogin, clearSession, onSessionChange } from '../src/api.js';

const storage = new Map();
globalThis.sessionStorage = {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key),
};

function json(data, status = 200) {
    return new Response(JSON.stringify(data), { status });
}

test('Prisijungimas ir žetonas HTTP antraštėje', async () => {
    globalThis.fetch = async (url, options) => {
        if (url.endsWith('/auth/login')) {
            assert.equal(options.headers.Authorization, undefined);
            return json({ access_token: 'access', refresh_token: 'refresh' });
        }
        assert.equal(options.headers.Authorization, 'Bearer access');
        return json({ id: 1, role: 'reader' });
    };
    saveLogin(await api('/auth/login', 'POST', { email: 'test@example.com', password: 'example' }, false));
    assert.equal((await api('/auth/me')).role, 'reader');
    clearSession(false);
});

test('Dvi vienalaikės 401 užklausos sukelia tik vieną refresh', async () => {
    saveLogin({ access_token: 'expired', refresh_token: 'old-refresh' });
    let refreshCount = 0;
    let updatedUser;
    onSessionChange(user => { updatedUser = user; });
    globalThis.fetch = async (url, options) => {
        if (url.endsWith('/auth/refresh')) {
            refreshCount++;
            assert.deepEqual(JSON.parse(options.body), { refresh_token: 'old-refresh' });
            await new Promise(resolve => setTimeout(resolve, 10));
            return json({ access_token: 'new-access', refresh_token: 'new-refresh' });
        }
        if (options.headers.Authorization === 'Bearer expired') return json({}, 401);
        assert.equal(options.headers.Authorization, 'Bearer new-access');
        if (url.endsWith('/auth/me')) return json({ id: 1, role: 'analyst' });
        return json([]);
    };
    const results = await Promise.all([api('/watchlists'), api('/dashboard')]);
    assert.deepEqual(results, [[], []]);
    assert.equal(refreshCount, 1);
    assert.equal(getTokens().refresh_token, 'new-refresh');
    assert.equal(updatedUser.role, 'analyst');
    clearSession(false);
});

test('Negaliojantis refresh išvalo sesiją', async () => {
    saveLogin({ access_token: 'expired', refresh_token: 'revoked' });
    globalThis.fetch = async () => json({}, 401);
    await assert.rejects(api('/watchlists'), /session has ended/);
    assert.equal(getTokens(), null);
});

test('403 nėra autentifikacijos klaida, refresh nevykdomas', async () => {
    saveLogin({ access_token: 'valid', refresh_token: 'valid-refresh' });
    let requests = 0;
    globalThis.fetch = async () => { requests++; return json({}, 403); };
    await assert.rejects(api('/watchlists', 'POST', {}), /permission/);
    assert.equal(requests, 1);
    assert.equal(getTokens().access_token, 'valid');
    clearSession(false);
});

test('204 atsakymas neturi JSON turinio', async () => {
    saveLogin({ access_token: 'valid', refresh_token: 'refresh' });
    globalThis.fetch = async () => new Response(null, { status: 204 });
    assert.equal(await api('/auth/logout', 'POST'), null);
    clearSession(false);
});

test('Tinklo klaida nepašalina žetonų', async () => {
    saveLogin({ access_token: 'valid', refresh_token: 'refresh' });
    globalThis.fetch = async () => { throw new Error('offline'); };
    await assert.rejects(api('/dashboard'), /Cannot reach/);
    assert.equal(getTokens().refresh_token, 'refresh');
    clearSession(false);
});
