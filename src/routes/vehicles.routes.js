const { Router } = require('express');
const ctrl = require('../controllers/clientsController');
const validate = require('../middlewares/validate');
const vv = require('../validators/vehicleValidator');

const router = Router({ mergeParams: true });

router.post('/', validate(vv.addVehicle), ctrl.addVehicle);
router.get('/', validate(vv.getVehicles), ctrl.getVehicles);

module.exports = router;
