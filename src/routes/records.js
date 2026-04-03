const express = require('express');
const { requireAuth } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roleCheck');
const {
  getAllRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord
} = require('../controllers/recordController');

const router = express.Router();

// Read routes (viewer, analyst, admin)
router.get('/', requireAuth, requireRole('viewer', 'analyst', 'admin'), getAllRecords);
router.get('/:id', requireAuth, requireRole('viewer', 'analyst', 'admin'), getRecordById);

// Write routes (admin only)
router.post('/', requireAuth, requireRole('admin'), createRecord);
router.put('/:id', requireAuth, requireRole('admin'), updateRecord);
router.delete('/:id', requireAuth, requireRole('admin'), deleteRecord);

module.exports = router;
