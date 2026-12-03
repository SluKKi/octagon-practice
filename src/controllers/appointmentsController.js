const appointmentService = require('../services/appointmentService');

exports.getAll = async (req, res, next) => {
  try {
    const appointments = await appointmentService.getAll(req.query);
    res.json({ data: appointments });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const appointment = await appointmentService.getById(req.params.id);
    res.json({ data: appointment });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const appointment = await appointmentService.create(req.body);
    res.status(201).json({ data: appointment });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const appointment = await appointmentService.update(req.params.id, req.body);
    res.json({ data: appointment });
  } catch (err) { next(err); }
};

exports.cancel = async (req, res, next) => {
  try {
    const appointment = await appointmentService.cancel(req.params.id);
    res.json({ data: appointment });
  } catch (err) { next(err); }
};

exports.getAvailableSlots = async (req, res, next) => {
  try {
    const slots = await appointmentService.getAvailableSlots(
      req.query.date,
      parseInt(req.query.employeeId, 10),
      parseInt(req.query.serviceId, 10),
    );
    res.json({ data: slots });
  } catch (err) { next(err); }
};
