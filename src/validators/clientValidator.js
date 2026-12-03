const { body, param, query } = require('express-validator');

const createClient = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('email').optional({ nullable: true }).isEmail().withMessage('Invalid email format'),
];

const updateClient = [
  param('id').isInt().withMessage('Invalid client ID'),
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('phone').optional().trim().notEmpty().withMessage('Phone cannot be empty'),
  body('email').optional({ nullable: true }).isEmail().withMessage('Invalid email format'),
];

const getClient = [
  param('id').isInt().withMessage('Invalid client ID'),
];

const searchClients = [
  query('search').optional().trim(),
];

module.exports = { createClient, updateClient, getClient, searchClients };
