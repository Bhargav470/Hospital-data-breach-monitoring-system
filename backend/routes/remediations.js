const router = require('express').Router();
const ctrl = require('../controllers/remediationController');
const { protect, authorize } = require('../middleware/authMiddleware');
const audit = require('../middleware/auditLogger');

router.get('/', protect, ctrl.getAll);
router.post('/', protect, authorize('Admin', 'Manager'), audit('CREATE_REMEDIATION'), ctrl.create);
router.put('/:id', protect, authorize('Admin', 'Manager', 'Analyst'), audit('UPDATE_REMEDIATION'), ctrl.updateStatus);

module.exports = router;
