import { courtPhoto } from '../photo';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { api, saveLogin, clearSession } from '../api';
import { ErrorMessage } from '../components/Common';

export default function AuthPage({ register = false, onLogin, notify }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    async function submit(event) {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.currentTarget));
        setBusy(true);
        setError('');
        try {
            // Po registracijos naudotojas iš karto prijungiamas. Abu metodai nereikalauja JWT.
            if (register) await api('/auth/register', 'POST', data, false);
            const tokens = await api('/auth/login', 'POST', data, false);
            saveLogin(tokens);
            const user = await api('/auth/me');
            onLogin(user);
            notify(register ? 'Account created. Welcome to Hoopfolio!' : 'Signed in successfully.');
        } catch (error) {
            clearSession(false);
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return <div className="auth-layout">
        <div className="auth-image">
            <img src={courtPhoto} alt="Basketball on a wooden court in a dimly lit gym" />
            <div className="auth-image-caption">
                <span>THE SCOUTING WORKSPACE</span>
                <strong>See the game differently.</strong>
            </div>
        </div>
        <section className="auth-form">
            <span className="eyebrow">WELCOME TO HOOPFOLIO</span>
            <h1>{register ? 'Create an account' : 'Sign in'}</h1>
            <p className="muted">
                {register ? 'Start exploring basketball talent.' : 'Access your scouting workspace.'}
            </p>
            <form className="form-stack" onSubmit={submit}>
                {error && <ErrorMessage message={error} />}
                <label>Email<input name="email" type="email" autoComplete="email" required placeholder="you@example.com" /></label>
                <label>Password<input
                    name="password"
                    type="password"
                    autoComplete={register ? 'new-password' : 'current-password'}
                    required
                    minLength={register ? 8 : undefined}
                    maxLength={register ? 128 : undefined}
                    placeholder={register ? 'At least 8 characters' : 'Your password'}
                /></label>
                <button className="button primary auth-submit" disabled={busy}>
                    {busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}
                    <ArrowRight size={17} />
                </button>
            </form>
            <p className="auth-switch">
                {register ? 'Already have an account?' : 'New to Hoopfolio?'}
                <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link>
            </p>
        </section>
    </div>;
}
