const router = require('express').Router();
const ctrl   = require('../controllers/employee.controller');
const { auth, isAdmin } = require('../middleware/auth');

router.get('/stats',          auth,          ctrl.getStats);
router.get('/export/excel',   auth,          ctrl.exportExcel);
router.get('/',               auth,          ctrl.getAll);
router.get('/:id',            auth,          ctrl.getById);
router.post('/',              auth, isAdmin, ctrl.create);
router.put('/:id',            auth, isAdmin, ctrl.update);
router.delete('/:id',         auth, isAdmin, ctrl.delete);

module.exports = router;
