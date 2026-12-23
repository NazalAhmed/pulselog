import { Router } from 'express';
import {
  addIncidentNote,
  createIncident,
  deleteIncident,
  getIncidentById,
  getIncidents,
  updateIncident,
} from '../controllers/incidentController.js';

const router = Router();

router.route('/').get(getIncidents).post(createIncident);
router.route('/:id').get(getIncidentById).patch(updateIncident).delete(deleteIncident);
router.route('/:id/notes').post(addIncidentNote);

export default router;