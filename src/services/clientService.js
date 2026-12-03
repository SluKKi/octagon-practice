const { Client, Vehicle, sequelize } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');

class ClientService {
  async search(searchTerm) {
    const where = {};
    if (searchTerm) {
      where[Op.or] = [
        { name: { [Op.like]: `%${searchTerm}%` } },
        { phone: { [Op.like]: `%${searchTerm}%` } },
        { email: { [Op.like]: `%${searchTerm}%` } },
      ];
    }
    return Client.findAll({ where, order: [['createdAt', 'DESC']] });
  }

  async getById(id) {
    const client = await Client.findByPk(id, {
      include: [{ model: Vehicle, as: 'vehicles' }],
    });
    if (!client) throw ApiError.notFound('Client not found');
    return client;
  }

  async create(data) {
    return Client.create(data);
  }

  async update(id, data) {
    const client = await Client.findByPk(id);
    if (!client) throw ApiError.notFound('Client not found');
    await client.update(data);
    return client;
  }

  async addVehicle(clientId, data) {
    const client = await Client.findByPk(clientId);
    if (!client) throw ApiError.notFound('Client not found');
    return Vehicle.create({ ...data, clientId });
  }

  async getVehicles(clientId) {
    const client = await Client.findByPk(clientId);
    if (!client) throw ApiError.notFound('Client not found');
    return Vehicle.findAll({ where: { clientId } });
  }
}

module.exports = new ClientService();
