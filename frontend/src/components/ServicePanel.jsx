import { useState } from 'react';

const INITIAL_FORM = { name: '', owner: '', endpointUrl: '' };

export default function ServicePanel({ services, onCreateService, onDeleteService }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError('');

    if (!form.name.trim() || !form.owner.trim()) {
      setFormError('Service name and owner are required.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateService({
        name: form.name.trim(),
        owner: form.owner.trim(),
        endpointUrl: form.endpointUrl.trim(),
      });
      setForm(INITIAL_FORM);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel">
      <h2>Monitored Services</h2>

      <form onSubmit={handleSubmit} className="stack-form">
        <input
          type="text"
          placeholder="Service name (e.g., Auth API)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          type="text"
          placeholder="Owner team (e.g., Platform)"
          value={form.owner}
          onChange={(e) => setForm({ ...form, owner: e.target.value })}
        />
        <input
          type="url"
          placeholder="Health URL (optional)"
          value={form.endpointUrl}
          onChange={(e) => setForm({ ...form, endpointUrl: e.target.value })}
        />
        <button type="submit" disabled={submitting}>
          {submitting ? 'Adding...' : 'Add Service'}
        </button>
        {formError && <p className="error-text">{formError}</p>}
      </form>

      <ul className="service-list">
        {services.length === 0 ? (
          <li className="muted">No services registered yet.</li>
        ) : (
          services.map((svc) => (
            <li key={svc._id} className="service-item">
              <div>
                <strong>{svc.name}</strong>
                <div className="muted">{svc.owner}</div>
              </div>
              <div className="row-actions">
                <span className={`badge status-${svc.status.toLowerCase()}`}>
                  {svc.status}
                </span>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => onDeleteService(svc._id)}
                >
                  Delete
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </section>
  );
}