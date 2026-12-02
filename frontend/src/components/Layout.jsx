import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, List, Shield, Menu, X, Github } from 'lucide-react';
import { api } from '../api';

export function Logo() {
    return <Link to="/" className="logo">hoopfolio<span>.</span></Link>;
}

export function Header({ user, onLogout, logoutBusy }) {
    // open nurodo, ar mobilusis meniu atidarytas.
    const [open, setOpen] = useState(false);
    const location = useLocation();
    // Perėjus į kitą puslapį, mobilusis meniu uždaromas.
    useEffect(() => { setOpen(false); }, [location.pathname]);

    return <header className="site-header">
        <div className="container header-inner">
            <Logo />
            {user ? <>
                <button
                    className="hamburger icon-button"
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                    aria-controls="main-nav"
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X /> : <Menu />}
                </button>
                <nav id="main-nav" className={open ? 'main-nav open' : 'main-nav'} aria-label="Main navigation">
                    <div className="nav-links">
                        <NavLink to="/" end><LayoutDashboard size={17} /> Overview</NavLink>
                        <NavLink to="/watchlists"><List size={17} /> Watchlists</NavLink>
                        {user.role === 'admin' && <NavLink to="/admin"><Shield size={17} /> Administration</NavLink>}
                    </div>
                    <div className="account">
                        <div className="account-label">
                            <strong>{user.email}</strong>
                            <small>{user.role}</small>
                        </div>
                        <button className="button secondary signout" onClick={onLogout} disabled={logoutBusy}>Sign out</button>
                    </div>
                </nav>
            </> : <span className="header-caption">Basketball scouting</span>}
        </div>
    </header>;
}

export function Footer() {
    const [status, setStatus] = useState('Checking API…');
    useEffect(() => {
        let active = true;
        async function checkApi() {
            try {
                await api('/', 'GET', undefined, false);
                if (active) setStatus('API online');
            } catch {
                if (active) setStatus('API unavailable');
            }
        }
        checkApi();
        return () => { active = false; };
    }, []);
    return <footer className="site-footer">
        <div className="container footer-inner">
            <div><strong>Hoopfolio</strong><small>Basketball scouting workspace</small></div>
            <div className="footer-links">
                <span className="api-status">{status}</span>
                <a href="https://github.com/ncyxie/Hoopfolio" target="_blank" rel="noreferrer"><Github size={16} /> Project documentation</a>
            </div>
        </div>
    </footer>;
}
