const { body, param, query } = require('express-validator');

const createWorkOrder = [
  body('appointmentId').optional().isInt().withMessage('appointmentId must be an integer'),
  body('clientId').optional().isInt().withMessage('clientId must be an integer'),
  body('vehicleId').optional().isInt().withMessage('vehicleId must be an integer'),
  body('employeeId').optional().isInt().withMessage('employeeId must be an integer'),
  body('serviceId').optional().isInt().withMessage('serviceId must be an integer'),
  body('description').optional().trim(),
  body('totalPrice').optional().isDecimal().withMessage('totalPrice must be a decimal'),
];

const updateStatus = [
  param('id').isInt().withMessage('Invalid work order ID'),
  body('status').notEmpty().withMessage('status is required'),
  body('comment').optional().trim(),
];

const getWorkOrders = [
  query('status').optional().isString(),
  query('clientId').optional().isInt().withMessage('clientId must be an integer'),
];

module.exports = { createWorkOrder, updateStatus, getWorkOrders };
