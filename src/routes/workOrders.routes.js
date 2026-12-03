const { Router } = require('express');
const ctrl = require('../controllers/workOrdersController');
const validate = require('../middlewares/validate');
const v = require('../validators/workOrderValidator');

const router = Router();

router.get('/', validate(v.getWorkOrders), ctrl.getAll);
router.post('/', validate(v.createWorkOrder), ctrl.create);
router.get('/:id', ctrl.getById);
router.patch('/:id/status', validate(v.updateStatus), ctrl.updateStatus);

module.exports = router;
