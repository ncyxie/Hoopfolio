import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { ErrorMessage, Loading } from './Common';
import { api } from '../api';
import { useApiData } from './useApiData';

// HTML dialog suteikia modalą, Escape klavišą ir fokuso valdymą.
export function Modal({ title, description, children, onClose, wide = false, busy = false }) {
    const dialog = useRef(null);
    const [closing, setClosing] = useState(false);
    const afterClose = useRef(null);

    // Langas pašalinamas tik pasibaigus uždarymo animacijai.
    function close(action = onClose) {
        if (afterClose.current) return;
        afterClose.current = action;
        setClosing(true);
    }

    function finishClose(event) {
        if (event.target !== dialog.current || event.animationName !== 'modal-out') return;
        if (!afterClose.current) return;
        dialog.current.close();
        afterClose.current();
    }

    useEffect(() => {
        dialog.current.showModal();
    }, []);
    return <dialog ref={dialog}
        className={`modal${wide ? ' wide' : ''}${closing ? ' closing' : ''}`}
        aria-labelledby="modal-title"
        onAnimationEnd={finishClose}
        onCancel={event => {
            event.preventDefault();
            if (!busy) close();
        }}
        onKeyDown={event => { if (closing) event.preventDefault(); }}
    >
        <div className="modal-header">
            <div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
            <button type="button" className="icon-button" aria-label="Close dialog" onClick={() => close()} disabled={busy || closing}>
                <X size={21} />
            </button>
        </div>
        {/* Formos ir mygtukai naudoja bendrą uždarymo funkciją. */}
        {children(close)}
    </dialog>;
}

export function EditModal({ title, description, children, onClose, onSave, onSaved, wide }) {
    // Vykstant išsaugojimui, formos laukai ir mygtukai išjungiami.
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function submit(event, close) {
        event.preventDefault();
        // Formos laukų name ir value reikšmės surenkamos į objektą.
        const data = Object.fromEntries(new FormData(event.currentTarget));
        setBusy(true);
        setError('');
        try {
            const message = await onSave(data);
            close(() => onSaved(message));
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    }
    return <Modal title={title} description={description} onClose={onClose} wide={wide} busy={busy}>
        {close => <form onSubmit={event => submit(event, close)}>
            <div className="modal-body form-stack">
                {error && <ErrorMessage message={error} />}
                <fieldset disabled={busy}>{children}</fieldset>
            </div>
            <div className="modal-footer">
                <button type="button" className="button secondary" disabled={busy} onClick={() => close()}>Cancel</button>
                <button className="button primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            </div>
        </form>}
    </Modal>;
}

export function DeleteModal({ name, path, onClose, onSaved }) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    async function remove(close) {
        setBusy(true);
        setError('');
        try {
            await api(path, 'DELETE');
            close(() => onSaved('Item deleted.'));
        } catch (error) {
            setError(error.message);
            setBusy(false);
        }
    }
    return <Modal title="Delete item?" onClose={onClose} busy={busy}>
        {close => <>
            <div className="modal-body">
                <p>Are you sure you want to delete <strong>{name}</strong>? This action cannot be undone.</p>
                {error && <ErrorMessage message={error} />}
            </div>
            <div className="modal-footer">
                <button className="button secondary" disabled={busy} onClick={() => close()}>Cancel</button>
                <button className="button danger" disabled={busy} onClick={() => remove(close)}>
                    {busy ? 'Deleting…' : 'Delete'}
                </button>
            </div>
        </>}
    </Modal>;
}

export function ReportView({ path, onClose }) {
    const { data: report, loading, error, reload } = useApiData(path);
    return <Modal title="Scouting report" onClose={onClose} wide>
        {close => <>
            <div className="modal-body">
                {loading && <Loading />}
                {error && <ErrorMessage message={error} retry={reload} />}
                {!loading && !error && <>
                    <p className="muted">{report.scout_name} · {report.observation_date}</p>
                    <div className="score-grid">
                        <div>Offense<strong>{report.offense_rating}/10</strong></div>
                        <div>Defense<strong>{report.defense_rating}/10</strong></div>
                        <div>Overall<strong>{report.overall_rating}/10</strong></div>
                    </div>
                    <div className="report-text">
                        {[['Strengths', report.strengths], ['Weaknesses', report.weaknesses], ['Insights', report.insights], ['Conclusion', report.conclusion], ['Statistics note', report.statistics_note]].map(([label, value]) => <section key={label}><h3>{label}</h3><p>{value || '—'}</p></section>)}
                    </div>
                </>}
            </div>
            <div className="modal-footer">
                <button className="button secondary" onClick={() => close()}>Close</button>
            </div>
        </>}
    </Modal>;
}
