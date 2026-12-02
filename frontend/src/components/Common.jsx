import { ChevronLeft, ChevronRight, Pencil, Trash2, ExternalLink, AlertCircle, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Loading() {
    return <div className="state-box" role="status"><LoaderCircle className="spinner" size={22} /> Loading…</div>;
}

export function ErrorMessage({ message, retry }) {
    return <div className="error-message" role="alert">
        <AlertCircle size={19} />
        <span>{message}</span>
        {retry && <button className="button secondary" onClick={retry}>Try again</button>}
    </div>;
}

export function Empty({ text = 'No results found.' }) {
    return <div className="state-box">{text}</div>;
}

export function Pagination({ page, count, onChange }) {
    return <div className="pagination" aria-label="Pagination">
        <button className="button secondary" disabled={page === 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16} /> Previous</button>
        <span>Page {page}</span>
        <button className="button secondary" disabled={count < 10} onClick={() => onChange(page + 1)}>Next <ChevronRight size={16} /></button>
    </div>;
}

export function Actions({ to, onView, onEdit, onDelete }) {
    return <div className="actions">
        {to && <Link className="button secondary small" to={to}>Open <ExternalLink size={14} /></Link>}
        {onView && <button className="button secondary small" onClick={onView}>View</button>}
        {onEdit && <button className="button secondary small" onClick={onEdit}><Pencil size={14} /> Edit</button>}
        {onDelete && <button className="button secondary small delete-button" onClick={onDelete}><Trash2 size={14} /> Delete</button>}
    </div>;
}

// Pagal rolę ir savininko ID rodomi veiksmai. Teises tikrina serveris.
export function canEdit(user) {
    return user.role === 'admin' || user.role === 'analyst';
}

export function canManage(user, ownerId) {
    return user.role === 'admin' || (user.role === 'analyst' && user.id === ownerId);
}

// Puslapio numeris ir netušti filtrai perduodami kaip URL parametrai.
export function queryString(page, filters = {}) {
    const params = new URLSearchParams({ page, per_page: 10 });
    for (const [name, value] of Object.entries(filters)) {
        if (value) params.set(name, value);
    }
    return '?' + params.toString();
}
