const router = require('express').Router();
const ctrl   = require('../controllers/attendance.controller');
const { auth } = require('../middleware/auth');

router.get('/summary', auth, ctrl.getSummary);
router.get('/',        auth, ctrl.getByMonth);
router.post('/',       auth, ctrl.checkin);
router.put('/:id',     auth, ctrl.update);

module.exports = router;
