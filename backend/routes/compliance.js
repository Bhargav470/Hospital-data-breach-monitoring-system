const router = require('express').Router();
const ctrl = require('../controllers/complianceController');
const { protect, authorize } = require('../middleware/authMiddleware');
const audit = require('../middleware/auditLogger');

router.get('/', protect, ctrl.getAll);
router.post('/', protect, authorize('Admin', 'Manager'), audit('CREATE_COMPLIANCE'), ctrl.create);
router.put('/:id/status', protect, authorize('Admin', 'Manager'), audit('UPDATE_COMPLIANCE'), ctrl.updateStatus);

module.exports = router;
