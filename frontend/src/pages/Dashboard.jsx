import { courtPhoto } from '../photo';
import { Link } from 'react-router-dom';
import { List, UsersRound, ClipboardList, ArrowRight } from 'lucide-react';
import { useApiData } from '../components/useApiData';
import { Loading, ErrorMessage, Empty } from '../components/Common';

export default function Dashboard() {
    const { data, loading, error, reload } = useApiData('/dashboard');
    return <>
        <section className="hero">
            <div>
                <span className="eyebrow">BASKETBALL SCOUTING</span>
                <h1>Scouting overview</h1>
                <p>Track your collections, evaluate talent and stay organized.</p>
            </div>
            <img src={courtPhoto} alt="Basketball on a wooden court" />
        </section>
        {loading && <Loading />}
        {error && <ErrorMessage message={error} retry={reload} />}
        {!loading && !error && <>
            <div className="stats-grid">
                <div className="stat">
                    <div><span>Watchlists</span><List size={21} /></div>
                    <strong>{String(data.total_watchlists).padStart(2, '0')}</strong>
                </div>
                <div className="stat">
                    <div><span>Entries</span><UsersRound size={21} /></div>
                    <strong>{String(data.total_entries).padStart(2, '0')}</strong>
                </div>
                <div className="stat">
                    <div><span>Reports</span><ClipboardList size={21} /></div>
                    <strong>{String(data.total_reports).padStart(2, '0')}</strong>
                </div>
            </div>
            <section className="panel-section">
                <div className="section-heading">
                    <div><h2>Watchlist overview</h2><p>Entries and reports across your scouting collections.</p></div>
                    <Link className="button secondary" to="/watchlists">View watchlists <ArrowRight size={16} /></Link>
                </div>
                {data.watchlists.length === 0 ? <Empty text="No watchlists yet." /> : <div className="table-wrap">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Watchlist</th>
                                <th>Entries</th>
                                <th>Reports</th>
                                <th><span className="sr-only">Open</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.watchlists.map(list => <tr key={list.id}>
                                <td><Link className="table-link" to={`/watchlists/${list.id}`}>{list.name}</Link></td>
                                <td>{list.entries_count}</td>
                                <td>{list.reports_count}</td>
                                <td>
                                    <Link className="icon-button" aria-label={`Open ${list.name}`} to={`/watchlists/${list.id}`}>
                                        <ArrowRight size={18} />
                                    </Link>
                                </td>
                            </tr>)}
                        </tbody>
                    </table>
                </div>}
            </section>
        </>}
    </>;
}
