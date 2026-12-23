import { useCallback, useEffect, useMemo, useState } from 'react';
import { incidentsApi, servicesApi } from '../api/pulselog.js';
import ServicePanel from '../components/ServicePanel.jsx';
import IncidentForm from '../components/IncidentForm.jsx';
import IncidentDrawer from '../components/IncidentDrawer.jsx';

export default function Dashboard() {
  const [services, setServices] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    severity: '',
    service: '',
    search: '',
  });
  const [loading, setLoading] = useState(true);
  const [bannerError, setBannerError] = useState('');

  const loadAll = useCallback(async (activeFilters) => {
    setLoading(true);
    setBannerError('');
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(activeFilters).filter(([, v]) => v !== '')
      );
      const [svcData, incData] = await Promise.all([
        servicesApi.list(),
        incidentsApi.list(cleanParams),
      ]);
      setServices(svcData);
      setIncidents(incData);
    } catch (err) {
      setBannerError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(filters);
  }, [filters, loadAll]);

  const selectedIncident = useMemo(
    () => incidents.find((item) => item._id === selectedId) || null,
    [incidents, selectedId]
  );

  async function handleCreateService(payload) {
    await servicesApi.create(payload);
    await loadAll(filters);
  }

  async function handleDeleteService(id) {
    await servicesApi.remove(id);
    await loadAll(filters);
  }

  async function handleCreateIncident(payload) {
    const created = await incidentsApi.create(payload);
    await loadAll(filters);
    setSelectedId(created._id);
  }

  async function handleStatusChange(id, status) {
    await incidentsApi.update(id, { status });
    await loadAll(filters);
  }

  async function handleAddNote(id, message) {
    await incidentsApi.addNote(id, message);
    await loadAll(filters);
  }

  async function handleDeleteIncident(id) {
    await incidentsApi.remove(id);
    if (selectedId === id) setSelectedId(null);
    await loadAll(filters);
  }

  const openCount = incidents.filter((i) => i.status !== 'Resolved').length;
  const outageCount = services.filter((s) => s.status === 'Outage').length;

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <h1>PulseLog</h1>
          <p className="muted">Cloud Service &amp; API Incident Tracker</p>
        </div>
        <div className="stats">
          <div className="stat-card">
            <span>Active Incidents</span>
            <strong>{openCount}</strong>
          </div>
          <div className="stat-card">
            <span>Services in Outage</span>
            <strong>{outageCount}</strong>
          </div>
        </div>
      </header>

      {bannerError && <div className="banner-error">{bannerError}</div>}

      <main className="grid-layout">
        <div className="sidebar-col">
          <ServicePanel
            services={services}
            onCreateService={handleCreateService}
            onDeleteService={handleDeleteService}
          />
          <IncidentForm
            services={services}
            onCreateIncident={handleCreateIncident}
          />
        </div>

        <section className="panel feed-col">
          <div className="toolbar">
            <input
              type="search"
              placeholder="Search incident title..."
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            />
            <select
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Statuses</option>
              <option value="Open">Open</option>
              <option value="Investigating">Investigating</option>
              <option value="Resolved">Resolved</option>
            </select>
            <select
              value={filters.severity}
              onChange={(e) => setFilters({ ...filters, severity: e.target.value })}
            >
              <option value="">All Severities</option>
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
            <select
              value={filters.service}
              onChange={(e) => setFilters({ ...filters, service: e.target.value })}
            >
              <option value="">All Services</option>
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <p className="muted">Loading incidents...</p>
          ) : incidents.length === 0 ? (
            <p className="muted">No incidents match the current filters.</p>
          ) : (
            <ul className="incident-list">
              {incidents.map((inc) => (
                <li
                  key={inc._id}
                  className={`incident-card ${inc._id === selectedId ? 'active' : ''}`}
                  onClick={() => setSelectedId(inc._id)}
                >
                  <div className="incident-top">
                    <strong>{inc.title}</strong>
                    <span className={`badge sev-${inc.severity.toLowerCase()}`}>
                      {inc.severity}
                    </span>
                  </div>
                  <div className="incident-meta">
                    <span>{inc.service?.name || 'Unknown Service'}</span>
                    <span>Status: {inc.status}</span>
                    <span>Notes: {inc.notes?.length || 0}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <IncidentDrawer
          incident={selectedIncident}
          onClose={() => setSelectedId(null)}
          onStatusChange={handleStatusChange}
          onAddNote={handleAddNote}
          onDeleteIncident={handleDeleteIncident}
        />
      </main>
    </div>
  );
}