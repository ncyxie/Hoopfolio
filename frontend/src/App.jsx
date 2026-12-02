import { useEffect, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom';
import { CheckCircle, X, AlertCircle } from 'lucide-react';
import { api, getTokens, clearSession, onSessionChange } from './api';
import { Header, Footer } from './components/Layout';
import { Loading, ErrorMessage } from './components/Common';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import Watchlists from './pages/Watchlists';
import WatchlistDetails from './pages/WatchlistDetails';
import EntryDetails from './pages/EntryDetails';
import Admin from './pages/Admin';

export default function App() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState(null);
    const [logoutBusy, setLogoutBusy] = useState(false);
    const location = useLocation();

    function notify(message, type = 'success') {
        setNotice({ message, type });
    }

    // Perkrovus puslapį, prisijungimas atkuriamas pagal išsaugotus žetonus.
    async function restoreSession() {
        setLoading(true);
        setError('');
        try {
            if (getTokens()) setUser(await api('/auth/me'));
        } catch (error) {
            if (getTokens()) setError(error.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // Refresh gali pakeisti rolę arba užbaigti prisijungimą.
        onSessionChange(nextUser => {
            setUser(nextUser);
            if (!nextUser) notify('Your session has ended. Please sign in again.', 'error');
        });
        restoreSession();
        return () => onSessionChange(() => {});
    }, []);

    // Pranešimas automatiškai paslepiamas po 5 sekundžių.
    useEffect(() => {
        if (!notice) return;
        const timer = setTimeout(() => setNotice(null), 5000);
        return () => clearTimeout(timer);
    }, [notice]);

    async function logout() {
        if (logoutBusy) return;
        setLogoutBusy(true);
        try {
            await api('/auth/logout', 'POST');
            clearSession();
            notify('Signed out.');
        } catch {
            clearSession();
            notify('Signed out locally. The server could not confirm the logout.', 'error');
        } finally {
            setLogoutBusy(false);
        }
    }

    // Parenkame rodomą puslapį pagal prisijungimo būseną.
    function pageContent() {
        if (loading) return <Loading />;
        if (error) {
            return <div className="state-box">
                <ErrorMessage message={error} retry={restoreSession} />
                <button className="button secondary" onClick={() => { clearSession(); setError(''); }}>Return to sign in</button>
            </div>;
        }
        if (!user) {
            return <Routes>
                <Route path="/login" element={<AuthPage key="login" onLogin={setUser} notify={notify} />} />
                <Route path="/register" element={<AuthPage key="register" register onLogin={setUser} notify={notify} />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>;
        }
        return <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/watchlists" element={<Watchlists user={user} notify={notify} />} />
            <Route path="/watchlists/:watchlistId" element={<WatchlistDetails key={location.pathname} user={user} notify={notify} />} />
            <Route path="/watchlists/:watchlistId/entries/:entryId" element={<EntryDetails key={location.pathname} user={user} notify={notify} />} />
            <Route path="/admin" element={user.role === 'admin' ? <Admin user={user} notify={notify} onUserChange={setUser} /> : <Navigate to="/" replace />} />
            <Route path="/login" element={<Navigate to="/" replace />} />
            <Route path="/register" element={<Navigate to="/" replace />} />
            <Route path="*" element={<div className="state-box"><h1>Page not found</h1><Link className="button primary" to="/">Back to overview</Link></div>} />
        </Routes>;
    }

    return <div className="site-shell">
        <Header user={user} onLogout={logout} logoutBusy={logoutBusy} />
        <main className="container main-content">
            {pageContent()}
        </main>
        <Footer />
        {notice && <div className={`notification ${notice.type}`} role={notice.type === 'error' ? 'alert' : 'status'}>
            {notice.type === 'error' ? <AlertCircle size={21} /> : <CheckCircle size={21} />}
            <span>{notice.message}</span>
            <button className="icon-button" aria-label="Dismiss message" onClick={() => setNotice(null)}>
                <X size={18} />
            </button>
        </div>}
    </div>;
}
