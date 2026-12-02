import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Plus, Search } from 'lucide-react';
import { Actions, canManage, Empty, ErrorMessage, Loading, Pagination, queryString } from '../components/Common';
import { useApiData } from '../components/useApiData';
import { EntryForm, ReportForm } from '../components/Forms';
import { DeleteModal, ReportView } from '../components/Modal';

export default function EntryDetails({ user, notify }) {
    // Pagal URL esančius ID sudaromi sąrašo, objekto ir ataskaitų API adresai.
    const { watchlistId, entryId } = useParams();
    const navigate = useNavigate();
    const listPath = `/watchlists/${watchlistId}`;
    const path = `${listPath}/entries/${entryId}`;
    const reportsPath = path + '/reports';
    const list = useApiData(listPath);
    const entry = useApiData(path);
    const [scoutName, setScoutName] = useState('');
    const [page, setPage] = useState(1);
    const [modal, setModal] = useState(null);
    const reports = useApiData(reportsPath + queryString(page, { scout_name: scoutName }));

    function searchReports(event) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setScoutName(form.get('search').trim());
        setPage(1);
        reports.reload();
    }
    function saved(message) {
        if (modal.mode === 'delete-entry') {
            notify(message);
            navigate(listPath);
            return;
        }
        if (modal.mode === 'delete-report' && reports.data?.length === 1 && page > 1) setPage(page - 1);
        setModal(null);
        notify(message);
        entry.reload();
        reports.reload();
    }

    if (list.loading || entry.loading) return <Loading />;
    if (list.error) return <ErrorMessage message={list.error} retry={list.reload} />;
    if (entry.error) return <ErrorMessage message={entry.error} retry={entry.reload} />;
    const item = entry.data;
    const manage = canManage(user, list.data.owner_id);
    return <>
        <div className="breadcrumbs">
            <Link to="/watchlists">Watchlists</Link>
            <ChevronRight size={15} />
            <Link to={listPath}>{list.data.name}</Link>
            <ChevronRight size={15} />
            <span>{item.target_name}</span>
        </div>
        <div className="page-heading">
            <div><span className="eyebrow">WATCHLIST ENTRY</span><h1>{item.target_name}</h1></div>
            {manage && <Actions onEdit={() => setModal({ mode: 'edit-entry' })} onDelete={() => setModal({ mode: 'delete-entry' })} />}
        </div>
        <div className="entry-summary">
            <div><span>Type</span><strong className="capitalize">{item.target_type}</strong></div>
            <div><span>Status</span><strong className="capitalize">{item.status}</strong></div>
            <div><span>Priority</span><strong className="capitalize">{item.priority}</strong></div>
            <div className="entry-context">
                <span>Context</span>
                <strong className="preserve-text">{item.context || '—'}</strong>
            </div>
        </div>
        <section className="panel-section">
            <div className="section-heading">
                <div><h2>Scouting reports</h2><p>Evaluations and observations for this entry.</p></div>
                {manage && <button className="button primary" onClick={() => setModal({ mode: 'create-report' })}><Plus size={18} /> New report</button>}
            </div>
            <form className="filter-bar" onSubmit={searchReports}>
                <label>Search by scout<input name="search" placeholder="Search reports…" /></label>
                <button className="button secondary"><Search size={16} /> Search</button>
            </form>
            {reports.loading && <Loading />}
            {reports.error && <ErrorMessage message={reports.error} retry={reports.reload} />}
            {!reports.loading && !reports.error && <>
                {reports.data.length === 0 && <Empty text="No scouting reports found." />}
                {reports.data.length > 0 && <div className="table-wrap">
                    <table className="data-table responsive-table">
                        <thead>
                            <tr>
                                <th>Scout</th>
                                <th>Date</th>
                                <th>Offense</th>
                                <th>Defense</th>
                                <th>Overall</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {reports.data.map(report => <tr key={report.id}>
                                <td data-label="Scout" className="table-link">{report.scout_name}</td>
                                <td data-label="Date">{report.observation_date}</td>
                                <td data-label="Offense">{report.offense_rating}</td>
                                <td data-label="Defense">{report.defense_rating}</td>
                                <td data-label="Overall">
                                    <strong className="rating">{report.overall_rating.toFixed(1)}</strong>
                                </td>
                                <td data-label="Actions">
                                    <Actions
                                        onView={() => setModal({ mode: 'view-report', item: report })}
                                        onEdit={canManage(user, report.author_id) ? () => setModal({ mode: 'edit-report', item: report }) : null}
                                        onDelete={canManage(user, report.author_id) ? () => setModal({ mode: 'delete-report', item: report }) : null}
                                    />
                                </td>
                            </tr>)}
                        </tbody>
                    </table>
                </div>}
                <Pagination page={page} count={reports.data.length} onChange={setPage} />
            </>}
        </section>
        {modal?.mode === 'edit-entry' && <EntryForm item={item} path={path} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'delete-entry' && <DeleteModal name={item.target_name} path={path} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'create-report' && <ReportForm path={reportsPath} onClose={() => setModal(null)} onSaved={saved} />}
        {modal?.mode === 'view-report' && <ReportView path={`${reportsPath}/${modal.item.id}`} onClose={() => setModal(null)} />}
        {modal?.mode === 'edit-report' && <ReportForm
            item={modal.item}
            path={`${reportsPath}/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
        {modal?.mode === 'delete-report' && <DeleteModal
            name={`report by ${modal.item.scout_name}`}
            path={`${reportsPath}/${modal.item.id}`}
            onClose={() => setModal(null)}
            onSaved={saved}
        />}
    </>;
}
