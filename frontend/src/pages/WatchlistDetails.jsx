import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Plus, ChevronRight, Filter } from 'lucide-react';
import { Actions, canManage, Empty, ErrorMessage, Loading, Pagination, queryString } from '../components/Common';
import { useApiData } from '../components/useApiData';
import { WatchlistForm, EntryForm } from '../components/Forms';
import { DeleteModal } from '../components/Modal';

export default function WatchlistDetails({ user, notify }) {
    // Sąrašo ID paimamas iš puslapio adreso.
    const { watchlistId } = useParams();
    const navigate = useNavigate();
    const path = `/watchlists/${watchlistId}`;
    const list = useApiData(path);
    const [page, setPage] = useState(1);
    const [filters, setFilters] = useState({});
    const [modal, setModal] = useState(null);
    const entries = useApiData(path + '/entries' + queryString(page, filters));

    function filterEntries(event) {
        event.preventDefault();
        setFilters(Object.fromEntries(new FormData(event.currentTarget)));
        setPage(1);
    }
    function saved(message) {
        if (modal.mode === 'delete-list') {
            notify(message);
            navigate('/watchlists');
            return;
        }
        if (modal.mode === 'delete-entry' && entries.data?.length === 1 && page > 1) setPage(page - 1);
        setModal(null);
        notify(message);
        list.reload();
        entries.reload();
    }

    if (list.loading) return <Loading />;
    if (list.error) return <ErrorMessage message={list.error} retry={list.reload} />;
    const item = list.data;
    const manage = canManage(user, item.owner_id);
    return <>
        <div className="breadcrumbs">
            <Link to="/watchlists">Watchlists</Link>
            <ChevronRight size={15} />
            <span>{item.name}</span>
        </div>
        <div className="page-heading">
            <div>
                <h1>{item.name}</h1>
                <p className="preserve-text">{item.purpose}</p>
                <small className="muted">Owner: {item.owner_name} · Created: {item.created_at?.slice(0, 10)}</small>
            </div>
            {manage && <Actions onEdit={() => setModal({ mode: 'edit-list' })} onDelete={() => setModal({ mode: 'delete-list' })} />}
        </div>
        <section className="panel-section">
            <div className="section-heading">
                <div><h2>Entries</h2><p>Players and teams in this watchlist.</p></div>
                {manage && <button className="button primary" onClick={() => setModal({ mode: 'create-entry' })}><Plus size={18} /> Add entry</button>}
            </div>
            <form className="filter-bar" onSubmit={filterEntries}>
                <label>Type<select name="target_type">
                    <option value="">All types</option>
                    <option value="player">Player</option>
                    <option value="team">Team</option>
                </select></label>
                <label>Status<select name="status">
                    <option value="">All statuses</option>
                    <option value="new">New</option>
                    <option value="watching">Watching</option>
                    <option value="closed">Closed</option>
                </select></label>
                <label>Priority<select name="priority">
                    <option value="">All priorities</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                </select></label>
                <button className="button secondary"><Filter size={16} /> Filter</button>
            </form>
            {entries.loading && <Loading />}
            {entries.error && <ErrorMessage message={entries.error} retry={entries.reload} />}
            {!entries.loading && !entries.error && <>
                {entries.data.length === 0 && <Empty text="No entries found." />}
                {entries.data.length > 0 && <div className="table-wrap">
                    <table className="data-table responsive-table">
                        <thead><tr><th>Name</th><th>Type</th><th>Status</th><th>Priority</th><th>Actions</th></tr></thead>
                        <tbody>
                            {entries.data.map(entry => <tr key={entry.id}>
                                <td data-label="Name">
                                    <Link className="table-link" to={`${path}/entries/${entry.id}`}>{entry.target_name}</Link>
                                </td>
                                <td data-label="Type" className="capitalize">{entry.target_type}</td>
                                <td data-label="Status"><span className="tag">{entry.status}</span></td>
                                <td data-label="Priority" className="capitalize">{entry.priority}</td>
                                <td data-label="Actions">
                                    <Actions
                                        to={`${path}/entries/${entry.id}`}
                                        onEdit={manage ? () => setModal({ mode: 'edit-entry', item: entry }) : null}
                                        onDelete={manage ? () => setModal({ mode: 'delete-entry', item: entry }) : null}
                                    />
                                </td>
                            </tr>)}
                        </tbody>
                    </table>
                </div>}
                <Pagination page={page} count={entries.data.length} onChange={setPage} />
            </>}
        </section>
        {modal?.mode === 'edit-list' && <WatchlistForm item={item} path={path} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'delete-list' && <DeleteModal name={item.name} path={path} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'create-entry' && <EntryForm path={path + '/entries'} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'edit-entry' && <EntryForm
            item={modal.item}
            path={`${path}/entries/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
        {modal?.mode === 'delete-entry' && <DeleteModal
            name={modal.item.target_name}
            path={`${path}/entries/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
    </>;
}
