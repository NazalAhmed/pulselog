import { useState } from 'react';

export default function IncidentDrawer({
  incident,
  onClose,
  onStatusChange,
  onAddNote,
  onDeleteIncident,
}) {
  const [noteText, setNoteText] = useState('');
  const [busy, setBusy] = useState(false);

  if (!incident) return null;

  async function handleNoteSubmit(e) {
    e.preventDefault();
    if (!noteText.trim()) return;
    setBusy(true);
    try {
      await onAddNote(incident._id, noteText.trim());
      setNoteText('');
    } finally {
      setBusy(false);
    }
  }

  return (
    <aside className="panel drawer">
      <div className="drawer-header">
        <div>
          <span className="muted">{incident.service?.name || 'Service'}</span>
          <h3>{incident.title}</h3>
        </div>
        <button type="button" className="ghost-btn" onClick={onClose}>
          Close
        </button>
      </div>

      <p>{incident.description || 'No description provided.'}</p>

      <div className="row-actions">
        <label>
          Status:{' '}
          <select
            value={incident.status}
            disabled={busy}
            onChange={(e) => onStatusChange(incident._id, e.target.value)}
          >
            <option value="Open">Open</option>
            <option value="Investigating">Investigating</option>
            <option value="Resolved">Resolved</option>
          </select>
        </label>

        <button
          type="button"
          className="danger-btn"
          onClick={() => onDeleteIncident(incident._id)}
        >
          Delete Incident
        </button>
      </div>

      {incident.resolvedAt && (
        <p className="muted">
          Resolved at: {new Date(incident.resolvedAt).toLocaleString()}
        </p>
      )}

      <h4>Timeline Notes</h4>
      <ul className="notes-list">
        {(incident.notes || []).length === 0 ? (
          <li className="muted">No notes recorded yet.</li>
        ) : (
          incident.notes.map((note) => (
            <li key={note._id} className="note-item">
              <div>{note.message}</div>
              <small className="muted">
                {new Date(note.createdAt).toLocaleString()}
              </small>
            </li>
          ))
        )}
      </ul>

      <form onSubmit={handleNoteSubmit} className="stack-form">
        <input
          type="text"
          placeholder="Add investigation or post-mortem note..."
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
        />
        <button type="submit" disabled={busy}>
          Add Note
        </button>
      </form>
    </aside>
  );
}