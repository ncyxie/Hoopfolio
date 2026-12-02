import { useState } from 'react';
import { EditModal } from './Modal';
import { api } from '../api';

// Visoms trims formoms: jei item yra, redaguojama (PUT), jei nėra – kuriama (POST).
export function WatchlistForm({ item, path, onClose, onSaved }) {
    async function save(data) {
        await api(path, item ? 'PUT' : 'POST', data);
        return item ? 'Watchlist updated.' : 'Watchlist created.';
    }
    return <EditModal
        title={item ? 'Edit watchlist' : 'New watchlist'}
        description="Organize a collection of basketball talent."
        onClose={onClose}
        onSave={save}
        onSaved={onSaved}
    >
        <label>Name<input
            name="name"
            required
            maxLength={100}
            defaultValue={item?.name || ''}
            placeholder="e.g. EuroLeague prospects"
        /></label>
        <label>Purpose<textarea
            name="purpose"
            required
            rows={3}
            defaultValue={item?.purpose || ''}
            placeholder="What are you scouting for?"
        /></label>
        <label>Owner name<input
            name="owner_name"
            required
            maxLength={100}
            defaultValue={item?.owner_name || ''}
            placeholder="Display name"
        /></label>
    </EditModal>;
}

export function EntryForm({ item, path, onClose, onSaved }) {
    async function save(data) {
        data.context = data.context || null;
        await api(path, item ? 'PUT' : 'POST', data);
        return item ? 'Entry updated.' : 'Entry added.';
    }
    return <EditModal
        title={item ? 'Edit entry' : 'Add entry'}
        description="Track a player or team in this watchlist."
        onClose={onClose}
        onSave={save}
        onSaved={onSaved}
    >
        <label>Name<input
            name="target_name"
            required
            maxLength={100}
            defaultValue={item?.target_name || ''}
            placeholder="Player or team name"
        /></label>
        <div>
            <span className="field-label" id="type-label">Type</span>
            <div className="radio-row" role="group" aria-labelledby="type-label">
                <label><input type="radio" name="target_type" value="player" defaultChecked={!item || item.target_type === 'player'} /> Player</label>
                <label><input type="radio" name="target_type" value="team" defaultChecked={item?.target_type === 'team'} /> Team</label>
            </div>
        </div>
        <div className="form-grid">
            <label>Status<select name="status" defaultValue={item?.status || 'new'}>
                <option value="new">New</option>
                <option value="watching">Watching</option>
                <option value="closed">Closed</option>
            </select></label>
            <label>Priority<select name="priority" defaultValue={item?.priority || 'medium'}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
            </select></label>
        </div>
        <label>Context (optional)<textarea name="context" rows={3} defaultValue={item?.context || ''} placeholder="Additional notes" /></label>
    </EditModal>;
}

export function ReportForm({ item, path, onClose, onSaved }) {
    // Balai saugomi būsenoje, kad bendras įvertinimas keistųsi įvedimo metu.
    const [offense, setOffense] = useState(item?.offense_rating ?? 7);
    const [defense, setDefense] = useState(item?.defense_rating ?? 7);
    async function save(data) {
        // Formos balai iš teksto konvertuojami į skaičius prieš siunčiant į API.
        data.offense_rating = Number(data.offense_rating);
        data.defense_rating = Number(data.defense_rating);
        data.statistics_note = data.statistics_note || null;
        await api(path, item ? 'PUT' : 'POST', data);
        return item ? 'Report updated.' : 'Report created.';
    }
    return <EditModal
        title={item ? 'Edit scouting report' : 'New scouting report'}
        description="Evaluate the selected player or team."
        wide
        onClose={onClose}
        onSave={save}
        onSaved={onSaved}
    >
        <div className="form-grid">
            <label>Scout name<input
                name="scout_name"
                required
                maxLength={100}
                defaultValue={item?.scout_name || ''}
                placeholder="Display name"
            /></label>
            <label>Observation date<input type="date" name="observation_date" required defaultValue={item?.observation_date || ''} /></label>
            <label>Strengths<textarea name="strengths" required rows={3} defaultValue={item?.strengths || ''} /></label>
            <label>Weaknesses<textarea name="weaknesses" required rows={3} defaultValue={item?.weaknesses || ''} /></label>
            <label>Insights<textarea name="insights" required rows={3} defaultValue={item?.insights || ''} /></label>
            <label>Conclusion<textarea name="conclusion" required rows={3} defaultValue={item?.conclusion || ''} /></label>
        </div>
        <label>Statistics note (optional)<textarea name="statistics_note" rows={2} defaultValue={item?.statistics_note || ''} /></label>
        <div className="form-grid">
            <label>Offense rating (1–10)<input
                type="number"
                name="offense_rating"
                required
                min={1}
                max={10}
                value={offense}
                onChange={event => setOffense(event.target.value)}
            /></label>
            <label>Defense rating (1–10)<input
                type="number"
                name="defense_rating"
                required
                min={1}
                max={10}
                value={defense}
                onChange={event => setDefense(event.target.value)}
            /></label>
        </div>
        <div className="overall-score">
            <span>Overall rating (calculated)</span>
            <strong>{((Number(offense) + Number(defense)) / 2).toFixed(1)} / 10</strong>
        </div>
    </EditModal>;
}
