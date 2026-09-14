const router = require('express').Router();
const ctrl   = require('../controllers/leave.controller');
const { auth, isAdmin } = require('../middleware/auth');

router.get('/',              auth,          ctrl.getAll);
router.post('/',             auth,          ctrl.create);
router.put('/:id/approve',   auth, isAdmin, ctrl.approve);
router.delete('/:id',        auth,          ctrl.delete);

module.exports = router;
