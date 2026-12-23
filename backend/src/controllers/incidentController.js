import Incident from '../models/Incident.js';
import Service from '../models/Service.js';

async function syncServiceStatus(serviceId) {
  const activeIncidents = await Incident.find({
    service: serviceId,
    status: { $in: ['Open', 'Investigating'] },
  });

  let nextStatus = 'Operational';
  if (activeIncidents.some((inc) => inc.severity === 'Critical')) {
    nextStatus = 'Outage';
  } else if (activeIncidents.some((inc) => inc.severity === 'High')) {
    nextStatus = 'Degraded';
  }

  await Service.findByIdAndUpdate(serviceId, { status: nextStatus });
}

export const getIncidents = async (req, res, next) => {
  try {
    const { status, severity, service, search } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (service) filter.service = service;
    if (search) {
      filter.title = { $regex: search.trim(), $options: 'i' };
    }

    const incidents = await Incident.find(filter)
      .populate('service', 'name owner status')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: incidents });
  } catch (err) {
    next(err);
  }
};

export const getIncidentById = async (req, res, next) => {
  try {
    const incident = await Incident.findById(req.params.id).populate(
      'service',
      'name owner status endpointUrl'
    );

    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    res.json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

export const createIncident = async (req, res, next) => {
  try {
    const { service: serviceId, title, description, severity } = req.body;

    const serviceExists = await Service.findById(serviceId);
    if (!serviceExists) {
      return res.status(400).json({ success: false, message: 'Referenced service does not exist' });
    }

    const incident = await Incident.create({
      service: serviceId,
      title,
      description,
      severity,
    });

    await syncServiceStatus(serviceId);

    const populated = await incident.populate('service', 'name owner status');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const updateIncident = async (req, res, next) => {
  try {
    const existing = await Incident.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    const allowedUpdates = ['title', 'description', 'severity', 'status'];
    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        existing[key] = req.body[key];
      }
    }

    if (existing.status === 'Resolved' && !existing.resolvedAt) {
      existing.resolvedAt = new Date();
    } else if (existing.status !== 'Resolved') {
      existing.resolvedAt = null;
    }

    await existing.save();
    await syncServiceStatus(existing.service);

    const populated = await existing.populate('service', 'name owner status');
    res.json({ success: true, data: populated });
  } catch (err) {
    next(err);
  }
};

export const addIncidentNote = async (req, res, next) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Note message is required' });
    }

    const incident = await Incident.findById(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    incident.notes.push({ message: message.trim() });
    await incident.save();

    res.status(201).json({ success: true, data: incident });
  } catch (err) {
    next(err);
  }
};

export const deleteIncident = async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);
    if (!incident) {
      return res.status(404).json({ success: false, message: 'Incident not found' });
    }

    await syncServiceStatus(incident.service);
    res.json({ success: true, message: 'Incident deleted' });
  } catch (err) {
    next(err);
  }
};