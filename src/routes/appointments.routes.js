const { Router } = require('express');
const ctrl = require('../controllers/appointmentsController');
const validate = require('../middlewares/validate');
const v = require('../validators/appointmentValidator');

const router = Router();

router.get('/', validate(v.getAppointments), ctrl.getAll);
router.get('/available', validate(v.getAvailableSlots), ctrl.getAvailableSlots);
router.post('/', validate(v.createAppointment), ctrl.create);
router.get('/:id', ctrl.getById);
router.patch('/:id', validate(v.updateAppointment), ctrl.update);
router.post('/:id/cancel', validate(v.cancelAppointment), ctrl.cancel);

module.exports = router;
