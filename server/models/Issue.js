import mongoose from 'mongoose';

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const issueSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: [
        'Roads',
        'Lights',
        'Garbage',
        'Water',
        'Drainage',
        'Parks',
        'Noise',
        'Other',
      ],
      required: true,
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Verified', 'In Progress', 'Resolved', 'Rejected'],
      default: 'Pending',
    },
    images: [{ type: String }],
    address: { type: String, default: '' },
    pincode: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: '' },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    confirmations: [voteSchema],
    disputes: [voteSchema],
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

export default mongoose.model('Issue', issueSchema);
