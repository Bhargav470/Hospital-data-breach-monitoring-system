const router = require('express').Router();
const ctrl = require('../controllers/breachController');
const { protect, authorize } = require('../middleware/authMiddleware');
const audit = require('../middleware/auditLogger');

router.get('/', protect, ctrl.getAll);
router.get('/:id', protect, ctrl.getById);
router.post('/', protect, authorize('Admin','Manager'), audit('CREATE_BREACH'), ctrl.create);
router.put('/:id', protect, authorize('Admin','Manager','Analyst'), audit('UPDATE_BREACH'), ctrl.update);
router.delete('/:id', protect, authorize('Admin'), audit('DELETE_BREACH'), ctrl.remove);

module.exports = router;