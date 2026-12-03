const { body, param } = require('express-validator');

const addVehicle = [
  param('id').isInt().withMessage('Invalid client ID'),
  body('make').trim().notEmpty().withMessage('Make is required'),
  body('model').trim().notEmpty().withMessage('Model is required'),
  body('licensePlate').trim().notEmpty().withMessage('License plate is required'),
  body('year').optional().isInt({ min: 1900, max: 2100 }).withMessage('Invalid year'),
  body('vin').optional().trim(),
];

const getVehicles = [
  param('id').isInt().withMessage('Invalid client ID'),
];

module.exports = { addVehicle, getVehicles };
