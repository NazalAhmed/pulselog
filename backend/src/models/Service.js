import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Service name is required'],
      trim: true,
      unique: true,
      maxlength: [80, 'Service name cannot exceed 80 characters'],
    },
    endpointUrl: { type: String, trim: true, default: '' },
    owner: { type: String, required: [true, 'Owner/team name is required'], trim: true },
    status: {
      type: String,
      enum: ['Operational', 'Degraded', 'Outage'],
      default: 'Operational',
    },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);