// Visos HTTP užklausos ir žetonų atnaujinimas vienoje vietoje.
const API_URL = (import.meta.env?.VITE_API_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
const STORAGE_KEY = 'hoopfolio_tokens';
// Vykstantis refresh: kitos užklausos laukia, o ne kartoja refresh.
let refreshPromise = null;
// Pasikeitus prisijungimui, senos užklausos negali pakeisti naujos sesijos.
let sessionVersion = 0;
// Pranešame App komponentui, kai naudotojas ar jo rolė pasikeičia.
let sessionListener = () => {};

export function onSessionChange(listener) {
    sessionListener = listener;
}

export function getTokens() {
    try {
        return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
    } catch {
        return null;
    }
}

// Žetonai saugomi naršyklės skirtuko sesijoje (sessionStorage).
export function saveLogin(tokens) {
    sessionVersion++;
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

export function clearSession(notifyListener = true) {
    sessionVersion++;
    sessionStorage.removeItem(STORAGE_KEY);
    if (notifyListener) sessionListener(null);
}

// Užklausa siunčiama JSON formatu, o access token perduodamas Authorization antraštėje.
async function send(path, method, data, token) {
    const headers = { Accept: 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (data !== undefined) headers['Content-Type'] = 'application/json';
    try {
        return await fetch(API_URL + path, {
            method,
            headers,
            body: data === undefined ? undefined : JSON.stringify(data),
        });
    } catch {
        throw new Error('Cannot reach the server. Please try again.');
    }
}

// Sąsajoje pateikiame aiškius, bet ne vidinę sistemos informaciją atskleidžiančius pranešimus.
async function readResponse(response, path, method) {
    if (response.status === 204) return null;
    if (response.ok) return response.json();

    let message = 'Something went wrong. Please try again.';
    if (response.status === 401) {
        message = path === '/auth/login' ? 'Incorrect email or password.' : 'Your session has ended. Please sign in again.';
    } else if (response.status === 403) {
        message = 'You do not have permission to perform this action.';
    } else if (response.status === 404) {
        message = 'The requested item was not found.';
    } else if (response.status === 409) {
        message = method === 'DELETE'
            ? 'Remove the related entries or reports before deleting this item.'
            : 'Could not complete the request. Please check your information.';
    } else if (response.status === 422) {
        message = 'Please check the form fields and try again.';
    }
    const error = new Error(message);
    error.status = response.status;
    throw error;
}

async function refreshTokens(version) {
    const tokens = getTokens();
    if (!tokens?.refresh_token) {
        clearSession();
        throw new Error('Your session has ended. Please sign in again.');
    }

    const response = await send('/auth/refresh', 'POST', { refresh_token: tokens.refresh_token });
    if (version !== sessionVersion) throw new Error('Your session has changed.');
    if (response.status === 401) clearSession();
    const updated = await readResponse(response, '/auth/refresh', 'POST');
    if (version !== sessionVersion) throw new Error('Your session has changed.');
    // Po refresh išsaugomi abu nauji žetonai, nes senasis refresh token nebegalioja.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(updated));

    // Rolė galėjo būti pakeista, todėl atnaujiname ir naudotojo informaciją.
    const me = await send('/auth/me', 'GET', undefined, updated.access_token);
    if (version !== sessionVersion) throw new Error('Your session has changed.');
    if (me.status === 401) clearSession();
    const user = await readResponse(me, '/auth/me', 'GET');
    if (version === sessionVersion) sessionListener(user);
}

export async function api(path, method = 'GET', data, protectedRoute = true) {
    const version = sessionVersion;
    const token = protectedRoute ? getTokens()?.access_token : undefined;
    let response = await send(path, method, data, token);

    if (protectedRoute && version !== sessionVersion) throw new Error('Your session has changed.');
    if (protectedRoute && response.status === 401) {
        // Jei kelios užklausos gauna 401 vienu metu, refresh vykdomas tik vieną kartą.
        if (refreshPromise) {
            await refreshPromise;
        } else if (getTokens()?.access_token === token || !getTokens()?.access_token) {
            // Jei kitas refresh jau baigėsi, naujo refresh nereikia.
            refreshPromise = refreshTokens(version);
            try {
                await refreshPromise;
            } finally {
                refreshPromise = null;
            }
        }
        if (version !== sessionVersion) throw new Error('Your session has changed.');
        // Pakartojame pradinę užklausą tik vieną kartą.
        response = await send(path, method, data, getTokens()?.access_token);
        if (version !== sessionVersion) throw new Error('Your session has changed.');
        if (response.status === 401) clearSession();
    }
    return readResponse(response, path, method);
}
