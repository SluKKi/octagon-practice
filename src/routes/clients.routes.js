const { Router } = require('express');
const ctrl = require('../controllers/clientsController');
const validate = require('../middlewares/validate');
const v = require('../validators/clientValidator');
const vehiclesRouter = require('./vehicles.routes');

const router = Router();

router.get('/', validate(v.searchClients), ctrl.search);
router.post('/', validate(v.createClient), ctrl.create);
router.get('/:id', validate(v.getClient), ctrl.getById);
router.patch('/:id', validate(v.updateClient), ctrl.update);
router.use('/:id/vehicles', vehiclesRouter);

module.exports = router;
