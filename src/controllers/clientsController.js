const clientService = require('../services/clientService');

exports.search = async (req, res, next) => {
  try {
    const clients = await clientService.search(req.query.search);
    res.json({ data: clients });
  } catch (err) { next(err); }
};

exports.getById = async (req, res, next) => {
  try {
    const client = await clientService.getById(req.params.id);
    res.json({ data: client });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const client = await clientService.create(req.body);
    res.status(201).json({ data: client });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const client = await clientService.update(req.params.id, req.body);
    res.json({ data: client });
  } catch (err) { next(err); }
};

exports.addVehicle = async (req, res, next) => {
  try {
    const vehicle = await clientService.addVehicle(req.params.id, req.body);
    res.status(201).json({ data: vehicle });
  } catch (err) { next(err); }
};

exports.getVehicles = async (req, res, next) => {
  try {
    const vehicles = await clientService.getVehicles(req.params.id);
    res.json({ data: vehicles });
  } catch (err) { next(err); }
};
