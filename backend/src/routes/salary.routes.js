const router = require('express').Router();
const ctrl   = require('../controllers/salary.controller');
const { auth, isAdmin } = require('../middleware/auth');

router.get('/export/excel',  auth, isAdmin, ctrl.exportExcel);
router.get('/',              auth,          ctrl.getAll);
router.post('/generate',     auth, isAdmin, ctrl.generate);
router.put('/:id',           auth, isAdmin, ctrl.update);

module.exports = router;
