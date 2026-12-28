const { readJsonFile, writeJsonFile } = require('../services/jsonStorage');

const COMPLAINTS_FILE = 'complaints.json';
const USERS_FILE = 'users.json';
const ALLOWED_STATUSES = ['Pending', 'In Progress', 'Resolved', 'Rejected'];

function generateComplaintId(complaints) {
  let nextNumber = complaints.length + 1;
  let newId = 'CMP' + String(nextNumber).padStart(3, '0');

  while (complaints.find(function (c) { return c.id === newId; })) {
    nextNumber = nextNumber + 1;
    newId = 'CMP' + String(nextNumber).padStart(3, '0');
  }

  return newId;
}

// POST /api/complaints (Authenticated users)
function createComplaint(req, res) {
  try {
    const subject = req.body.subject ? String(req.body.subject).trim() : '';
    const description = req.body.description ? String(req.body.description).trim() : '';
    const bookingId = req.body.bookingId ? String(req.body.bookingId).trim() : '';

    if (!subject || !description) {
      return res.status(400).json({
        success: false,
        message: 'Subject and description are required.',
      });
    }

    const users = readJsonFile(USERS_FILE);
    const currentUser = users.find(function (u) {
      return u.id === req.user.id;
    });

    const complaints = readJsonFile(COMPLAINTS_FILE);

    const newComplaint = {
      id: generateComplaintId(complaints),
      userId: req.user.id,
      userName: currentUser ? currentUser.name : req.user.email,
      bookingId: bookingId,
      subject: subject,
      description: description,
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    complaints.push(newComplaint);
    writeJsonFile(COMPLAINTS_FILE, complaints);

    return res.status(201).json({
      success: true,
      message: 'Complaint submitted successfully',
      complaint: newComplaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while submitting complaint.',
    });
  }
}

// GET /api/complaints (Admin sees all; user sees only their own)
function getComplaints(req, res) {
  try {
    const complaints = readJsonFile(COMPLAINTS_FILE);
    const result =
      req.user.role === 'admin'
        ? complaints
        : complaints.filter(function (c) {
            return c.userId === req.user.id;
          });

    return res.status(200).json({
      success: true,
      count: result.length,
      complaints: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve complaints.',
    });
  }
}

// GET /api/complaints/:id (Owner or Admin)
function getComplaintById(req, res) {
  try {
    const complaints = readJsonFile(COMPLAINTS_FILE);
    const complaint = complaints.find(function (c) {
      return c.id === req.params.id;
    });

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaint.userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    return res.status(200).json({
      success: true,
      complaint: complaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve complaint.',
    });
  }
}

// PUT /api/complaints/:id (Admin updates status/note)
function updateComplaint(req, res) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin permission required to update complaint status.',
      });
    }

    const complaints = readJsonFile(COMPLAINTS_FILE);
    const index = complaints.findIndex(function (c) {
      return c.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (req.body.status !== undefined) {
      const nextStatus = String(req.body.status).trim();
      if (!ALLOWED_STATUSES.includes(nextStatus)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be one of: ' + ALLOWED_STATUSES.join(', '),
        });
      }
      complaints[index].status = nextStatus;
    }

    if (req.body.adminNote !== undefined) {
      complaints[index].adminNote = String(req.body.adminNote).trim();
    }

    writeJsonFile(COMPLAINTS_FILE, complaints);

    return res.status(200).json({
      success: true,
      message: 'Complaint updated successfully',
      complaint: complaints[index],
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while updating complaint.',
    });
  }
}

// DELETE /api/complaints/:id (Owner or Admin)
function deleteComplaint(req, res) {
  try {
    const complaints = readJsonFile(COMPLAINTS_FILE);
    const index = complaints.findIndex(function (c) {
      return c.id === req.params.id;
    });

    if (index === -1) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found.',
      });
    }

    if (complaints[index].userId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied.',
      });
    }

    const deletedComplaint = complaints.splice(index, 1)[0];
    writeJsonFile(COMPLAINTS_FILE, complaints);

    return res.status(200).json({
      success: true,
      message: 'Complaint deleted successfully',
      complaint: deletedComplaint,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting complaint.',
    });
  }
}

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
};
