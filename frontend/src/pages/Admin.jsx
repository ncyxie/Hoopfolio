import { useState } from 'react';
import { api } from '../api';
import { useApiData } from '../components/useApiData';
import { Empty, ErrorMessage, Loading } from '../components/Common';

function UserRow({ item, onSave, busy }) {
    const [role, setRole] = useState(item.role);
    return <tr>
        <td data-label="ID">{item.id}</td>
        <td data-label="Email">{item.email}</td>
        <td data-label="Role">
            <select
                aria-label={`Role for ${item.email}`}
                value={role}
                onChange={event => setRole(event.target.value)}
                disabled={busy}
            >
                <option value="reader">Reader</option>
                <option value="analyst">Analyst</option>
                <option value="admin">Admin</option>
            </select>
        </td>
        <td data-label="Action">
            <button className="button primary small" disabled={busy || role === item.role} onClick={() => onSave(item.id, role)}>Save role</button>
        </td>
    </tr>;
}

export default function Admin({ user, onUserChange, notify }) {
    const { data: users, loading, error, reload } = useApiData('/admin/users');
    const [busy, setBusy] = useState(false);
    const [saveError, setSaveError] = useState('');

    async function changeRole(id, role) {
        setBusy(true);
        setSaveError('');
        try {
            const updated = await api(`/admin/users/${id}/role`, 'PUT', { role });
            notify('User role updated.');
            if (id === user.id) {
                // Savo rolę pakeitus iš karto pasikeičia ir meniu.
                onUserChange(updated);
            } else {
                reload();
            }
        } catch (error) {
            setSaveError(error.message);
        } finally {
            setBusy(false);
        }
    }

    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">WORKSPACE SETTINGS</span>
                <h1>Administration</h1>
                <p>Manage user roles and access to the workspace.</p>
            </div>
        </div>
        {saveError && <ErrorMessage message={saveError} />}
        {loading && <Loading />}
        {error && <ErrorMessage message={error} retry={reload} />}
        {!loading && !error && users.length === 0 && <Empty text="No users found." />}
        {!loading && !error && users.length > 0 && <div className="table-wrap">
            <table className="data-table responsive-table">
                <thead><tr><th>ID</th><th>Email</th><th>Role</th><th>Action</th></tr></thead>
                <tbody>
                    {users.map(item => <UserRow key={`${item.id}-${item.role}`} item={item} busy={busy} onSave={changeRole} />)}
                </tbody>
            </table>
        </div>}
    </>;
}
