const workOrderService = require('../services/workOrderService');

exports.getAll = async (req, res, next) => {
  try {
    const workOrders = await workOrderService.getAll(req.query);
    res.json({ data: workOrders });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const workOrder = await workOrderService.getById(req.params.id);
    res.json({ data: workOrder });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const workOrder = await workOrderService.create(req.body);
    res.status(201).json({ data: workOrder });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const workOrder = await workOrderService.updateStatus(
      req.params.id,
      req.body.status,
      req.body.comment,
    );
    res.json({ data: workOrder });
  } catch (err) { next(err); }
};
