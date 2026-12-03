const { WorkOrder, Appointment, Client, Vehicle, Employee, Service, StatusHistory } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { withTransaction } = require('../utils/transaction');

class WorkOrderService {
  async getAll(filters = {}) {
    const where = {};
    if (filters.status) where.status = filters.status;
    if (filters.clientId) where.clientId = filters.clientId;

    return WorkOrder.findAll({
      where,
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'phone'] },
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'make', 'model', 'licensePlate'] },
        { model: Employee, as: 'employee', attributes: ['id', 'name'] },
        { model: Service, as: 'service', attributes: ['id', 'name', 'price'] },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  async getById(id) {
    const workOrder = await WorkOrder.findByPk(id, {
      include: [
        { model: Client, as: 'client' },
        { model: Vehicle, as: 'vehicle' },
        { model: Employee, as: 'employee' },
        { model: Service, as: 'service' },
        { model: Appointment, as: 'appointment' },
        { model: StatusHistory, as: 'statusHistory', where: { entityType: 'work_order' }, required: false },
      ],
    });
    if (!workOrder) throw ApiError.notFound('Work order not found');
    return workOrder;
  }

  async create(data) {
    return withTransaction(async (t) => {
      let orderData = {};

      if (data.appointmentId) {
        const appointment = await Appointment.findByPk(data.appointmentId, { transaction: t });
        if (!appointment) throw ApiError.badRequest('Appointment not found');

        if (['cancelled', 'no_show'].includes(appointment.status)) {
          throw ApiError.badRequest('Cannot create work order from a cancelled or no-show appointment');
        }

        const existing = await WorkOrder.findOne({
          where: {
            appointmentId: data.appointmentId,
            status: { [Op.notIn]: ['cancelled'] },
          },
          transaction: t,
        });
        if (existing) {
          throw ApiError.conflict('An active work order already exists for this appointment');
        }

        orderData = {
          appointmentId: appointment.id,
          clientId: appointment.clientId,
          vehicleId: appointment.vehicleId,
          employeeId: appointment.employeeId,
          serviceId: appointment.serviceId,
          description: data.description || null,
          totalPrice: data.totalPrice || null,
          status: 'new',
        };

        if (['scheduled', 'confirmed'].includes(appointment.status)) {
          const allowed = Appointment.ALLOWED_TRANSITIONS[appointment.status] || [];
          if (allowed.includes('in_progress')) {
            const oldStatus = appointment.status;
            await appointment.update({ status: 'in_progress' }, { transaction: t });
            await StatusHistory.create({
              entityType: 'appointment',
              entityId: appointment.id,
              fromStatus: oldStatus,
              toStatus: 'in_progress',
              changedAt: new Date(),
            }, { transaction: t });
          }
        }
      } else {
        if (!data.clientId) throw ApiError.badRequest('clientId is required for manual work order');
        if (!data.vehicleId) throw ApiError.badRequest('vehicleId is required for manual work order');
        if (!data.employeeId) throw ApiError.badRequest('employeeId is required for manual work order');
        if (!data.serviceId) throw ApiError.badRequest('serviceId is required for manual work order');

        const [client, vehicle, employee, service] = await Promise.all([
          Client.findByPk(data.clientId, { transaction: t }),
          Vehicle.findByPk(data.vehicleId, { transaction: t }),
          Employee.findByPk(data.employeeId, { transaction: t }),
          Service.findByPk(data.serviceId, { transaction: t }),
        ]);

        if (!client) throw ApiError.badRequest('Client not found');
        if (!vehicle) throw ApiError.badRequest('Vehicle not found');
        if (!employee) throw ApiError.badRequest('Employee not found');
        if (!service) throw ApiError.badRequest('Service not found');

        if (vehicle.clientId !== data.clientId) {
          throw ApiError.badRequest('Vehicle does not belong to this client');
        }

        orderData = {
          clientId: data.clientId,
          vehicleId: data.vehicleId,
          employeeId: data.employeeId,
          serviceId: data.serviceId,
          description: data.description || null,
          totalPrice: data.totalPrice || service.price,
          status: 'new',
        };
      }

      const workOrder = await WorkOrder.create(orderData, { transaction: t });

      await StatusHistory.create({
        entityType: 'work_order',
        entityId: workOrder.id,
        fromStatus: null,
        toStatus: 'new',
        changedAt: new Date(),
      }, { transaction: t });

      return workOrder;
    });
  }

  async updateStatus(id, newStatus, comment = null) {
    const workOrder = await WorkOrder.findByPk(id);
    if (!workOrder) throw ApiError.notFound('Work order not found');

    const allowed = WorkOrder.ALLOWED_TRANSITIONS[workOrder.status] || [];
    if (!allowed.includes(newStatus)) {
      throw ApiError.conflict(
        `Cannot transition from '${workOrder.status}' to '${newStatus}'`,
        {
          currentStatus: workOrder.status,
          requestedStatus: newStatus,
          allowedTransitions: allowed,
        },
      );
    }

    await withTransaction(async (t) => {
      const updateData = { status: newStatus };
      if (newStatus === 'completed') {
        updateData.completedAt = new Date();
      }

      const oldStatus = workOrder.status;
      await workOrder.update(updateData, { transaction: t });

      await StatusHistory.create({
        entityType: 'work_order',
        entityId: id,
        fromStatus: oldStatus,
        toStatus: newStatus,
        changedAt: new Date(),
        comment,
      }, { transaction: t });

      if (newStatus === 'completed' && workOrder.appointmentId) {
        const appointment = await Appointment.findByPk(workOrder.appointmentId, { transaction: t });
        if (appointment && appointment.status === 'in_progress') {
          await appointment.update({ status: 'completed' }, { transaction: t });
          await StatusHistory.create({
            entityType: 'appointment',
            entityId: appointment.id,
            fromStatus: 'in_progress',
            toStatus: 'completed',
            changedAt: new Date(),
            comment: `Auto-completed: work order #${id} completed`,
          }, { transaction: t });
        }
      }
    });

    return this.getById(id);
  }
}

module.exports = new WorkOrderService();
