import Issue from '../models/Issue.js';
import User from '../models/User.js';

const validStatuses = ['Pending', 'Verified', 'In Progress', 'Resolved', 'Rejected'];

export const getAllIssues = async (_req, res) => {
  try {
    const issues = await Issue.find()
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return res.json(issues);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch issues' });
  }
};

export const getStats = async (_req, res) => {
  try {
    const [total, verified, resolved, pending] = await Promise.all([
      Issue.countDocuments(),
      Issue.countDocuments({ status: 'Verified' }),
      Issue.countDocuments({ status: 'Resolved' }),
      Issue.countDocuments({ status: 'Pending' }),
    ]);
    return res.json({ total, verified, resolved, pending });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch stats' });
  }
};

export const updateIssueStatus = async (req, res) => {
  try {
    const { status, adminNote } = req.body;
    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Valid status is required' });
    }
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    issue.status = status;
    if (adminNote !== undefined) issue.adminNote = adminNote;
    await issue.save();

    const populated = await Issue.findById(issue._id).populate('reportedBy', 'name email');
    return res.json(populated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update issue' });
  }
};

export const deleteIssue = async (req, res) => {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    return res.json({ message: 'Issue deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete issue' });
  }
};

export const getUsers = async (_req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 }).lean();
    return res.json(users);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch users' });
  }
};
