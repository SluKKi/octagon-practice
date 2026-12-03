const { body, param, query } = require('express-validator');

const createAppointment = [
  body('clientId').isInt().withMessage('clientId must be an integer'),
  body('vehicleId').isInt().withMessage('vehicleId must be an integer'),
  body('employeeId').isInt().withMessage('employeeId must be an integer'),
  body('serviceId').isInt().withMessage('serviceId must be an integer'),
  body('startTime').isISO8601().withMessage('startTime must be a valid ISO 8601 date'),
  body('notes').optional().trim(),
];

const updateAppointment = [
  param('id').isInt().withMessage('Invalid appointment ID'),
  body('startTime').optional().isISO8601().withMessage('startTime must be a valid ISO 8601 date'),
  body('notes').optional().trim(),
  body('status').optional().isString().withMessage('status must be a string'),
];

const cancelAppointment = [
  param('id').isInt().withMessage('Invalid appointment ID'),
];

const getAppointments = [
  query('date').optional().isISO8601().withMessage('date must be a valid ISO 8601 date'),
  query('dateFrom').optional().isISO8601().withMessage('dateFrom must be a valid ISO 8601 date'),
  query('dateTo').optional().isISO8601().withMessage('dateTo must be a valid ISO 8601 date'),
  query('employeeId').optional().isInt().withMessage('employeeId must be an integer'),
  query('status').optional().isString(),
];

const getAvailableSlots = [
  query('date').isISO8601().withMessage('date is required and must be a valid ISO 8601 date'),
  query('employeeId').isInt().withMessage('employeeId is required and must be an integer'),
  query('serviceId').isInt().withMessage('serviceId is required and must be an integer'),
];

module.exports = { createAppointment, updateAppointment, cancelAppointment, getAppointments, getAvailableSlots };
