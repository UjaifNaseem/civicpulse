import Issue from '../models/Issue.js';

const populateIssue = [
  { path: 'reportedBy', select: 'name email' },
  { path: 'confirmations.userId', select: 'name email' },
  { path: 'disputes.userId', select: 'name email' },
];

export const getIssues = async (req, res) => {
  try {
    const { category, status, sort } = req.query;
    const filter = {};
    if (category && category !== 'All') filter.category = category;
    if (status) filter.status = status;

    let sortOpt = { createdAt: -1 };
    if (sort === 'oldest') sortOpt = { createdAt: 1 };

    const issues = await Issue.find(filter)
      .populate('reportedBy', 'name email')
      .sort(sortOpt)
      .lean();

    return res.json(issues);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch issues' });
  }
};

export const getMyIssues = async (req, res) => {
  try {
    const issues = await Issue.find({ reportedBy: req.user._id })
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    return res.json(issues);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch your issues' });
  }
};

export const getSingleIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id).populate(populateIssue);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    return res.json(issue);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to fetch issue' });
  }
};

export const createIssue = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      priority,
      address,
      pincode,
      city,
      state,
    } = req.body;

    if (!title || !description || !category || !priority) {
      return res
        .status(400)
        .json({ message: 'Title, description, category, and priority are required' });
    }

    if (pincode && !/^\d{6}$/.test(String(pincode).trim())) {
      return res.status(400).json({ message: 'Pincode must be 6 digits' });
    }

    const imagePaths = (req.files || []).map((f) => `/uploads/${f.filename}`);

    const issue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      address: address || '',
      pincode: pincode ? String(pincode).trim() : '',
      city: city || '',
      state: state || '',
      images: imagePaths,
      reportedBy: req.user._id,
    });

    const populated = await Issue.findById(issue._id).populate('reportedBy', 'name email');
    return res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    if (err.message === 'Only image files are allowed') {
      return res.status(400).json({ message: err.message });
    }
    return res.status(500).json({ message: 'Failed to create issue' });
  }
};

const userVoted = (arr, userId) =>
  arr.some((v) => v.userId && v.userId.toString() === userId.toString());

export const confirmIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    if (issue.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot confirm your own report' });
    }
    if (userVoted(issue.confirmations, req.user._id)) {
      return res.status(400).json({ message: 'You have already confirmed this issue' });
    }

    issue.confirmations.push({ userId: req.user._id, timestamp: new Date() });
    if (issue.confirmations.length >= 3) {
      issue.status = 'Verified';
    }
    await issue.save();

    const populated = await Issue.findById(issue._id).populate(populateIssue);
    return res.json(populated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to confirm issue' });
  }
};

export const disputeIssue = async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) {
      return res.status(404).json({ message: 'Issue not found' });
    }
    if (issue.reportedBy.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot dispute your own report' });
    }
    if (userVoted(issue.disputes, req.user._id)) {
      return res.status(400).json({ message: 'You have already disputed this issue' });
    }

    issue.disputes.push({ userId: req.user._id, timestamp: new Date() });
    if (issue.disputes.length >= 3) {
      issue.status = 'Rejected';
    }
    await issue.save();

    const populated = await Issue.findById(issue._id).populate(populateIssue);
    return res.json(populated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to dispute issue' });
  }
};
