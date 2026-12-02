import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Actions, canEdit, canManage, Empty, ErrorMessage, Loading, Pagination, queryString } from '../components/Common';
import { useApiData } from '../components/useApiData';
import { WatchlistForm } from '../components/Forms';
import { DeleteModal } from '../components/Modal';

export default function Watchlists({ user, notify }) {
    const [name, setName] = useState('');
    const [page, setPage] = useState(1);
    const [modal, setModal] = useState(null);
    const { data: lists, loading, error, reload } = useApiData('/watchlists' + queryString(page, { name }));

    function searchLists(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setName(form.get('search').trim());
        setPage(1);
        reload();
    }
    // Po išsaugojimo uždaroma forma ir iš naujo gaunamas sąrašas.
    function saved(message) {
        // Ištrynus paskutinį puslapio įrašą, grįžtama į ankstesnį puslapį.
        if (modal.mode === 'delete' && lists?.length === 1 && page > 1) setPage(page - 1);
        setModal(null);
        notify(message);
        reload();
    }

    return <>
        <div className="page-heading">
            <div>
                <span className="eyebrow">SCOUTING COLLECTIONS</span>
                <h1>Watchlists</h1>
                <p>Organize and manage your scouting collections.</p>
            </div>
            {canEdit(user) && <button className="button primary" onClick={() => setModal({ mode: 'create' })}><Plus size={19} /> New watchlist</button>}
        </div>
        <form className="filter-bar" onSubmit={searchLists}>
            <label>Search by name<input name="search" placeholder="Search watchlists…" /></label>
            <button className="button secondary"><Search size={16} /> Search</button>
        </form>
        {loading && <Loading />}
        {error && <ErrorMessage message={error} retry={reload} />}
        {!loading && !error && <>
            {lists.length === 0 && <Empty text="No watchlists found." />}
            {lists.length > 0 && <div className="table-wrap">
                <table className="data-table responsive-table">
                    <thead><tr><th>Watchlist / purpose</th><th>Owner name</th><th>Actions</th></tr></thead>
                    <tbody>
                        {lists.map(item => <tr key={item.id}>
                            <td data-label="Watchlist / purpose">
                                <Link className="table-link" to={`/watchlists/${item.id}`}>{item.name}</Link>
                                <small className="cell-description">{item.purpose}</small>
                            </td>
                            <td data-label="Owner name">{item.owner_name}</td>
                            <td data-label="Actions">
                                <Actions
                                    to={`/watchlists/${item.id}`}
                                    onEdit={canManage(user, item.owner_id) ? () => setModal({ mode: 'edit', item }) : null}
                                    onDelete={canManage(user, item.owner_id) ? () => setModal({ mode: 'delete', item }) : null}
                                />
                            </td>
                        </tr>)}
                    </tbody>
                </table>
            </div>}
            <Pagination page={page} count={lists.length} onChange={setPage} />
        </>}
        {modal?.mode === 'create' && <WatchlistForm path="/watchlists" onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'edit' && <WatchlistForm
            item={modal.item}
            path={`/watchlists/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
        {modal?.mode === 'delete' && <DeleteModal
            name={modal.item.name}
            path={`/watchlists/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
    </>;
}
