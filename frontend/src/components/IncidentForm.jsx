import { useEffect, useState } from 'react';

export default function IncidentForm({ services, onCreateIncident }) {
  const [serviceId, setServiceId] = useState('');
  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState('Medium');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!serviceId && services.length > 0) {
      setServiceId(services[0]._id);
    }
  }, [services, serviceId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!serviceId) {
      setError('Add a service first before logging an incident.');
      return;
    }
    if (!title.trim()) {
      setError('Incident title is required.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateIncident({
        service: serviceId,
        title: title.trim(),
        severity,
        description: description.trim(),
      });
      setTitle('');
      setDescription('');
      setSeverity('Medium');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="panel stack-form">
      <h2>Log Incident</h2>
      <select value={serviceId} onChange={(e) => setServiceId(e.target.value)}>
        <option value="">Select service</option>
        {services.map((svc) => (
          <option key={svc._id} value={svc._id}>
            {svc.name} ({svc.status})
          </option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Incident title (e.g., JWT signing timeout)"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
        <option value="Critical">Critical</option>
      </select>

      <textarea
        rows="2"
        placeholder="Impact or symptoms (optional)"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <button type="submit" disabled={submitting}>
        {submitting ? 'Logging...' : 'Create Incident'}
      </button>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}