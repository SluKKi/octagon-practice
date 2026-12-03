const { Appointment, Client, Vehicle, Employee, Service, StatusHistory } = require('../models');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { withTransaction } = require('../utils/transaction');

class AppointmentService {
  async getAll(filters = {}) {
    const where = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.employeeId) {
      where.employeeId = filters.employeeId;
    }

    if (filters.date) {
      const dayStart = new Date(filters.date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(filters.date);
      dayEnd.setHours(23, 59, 59, 999);
      where.startTime = { [Op.between]: [dayStart, dayEnd] };
    } else if (filters.dateFrom || filters.dateTo) {
      where.startTime = {};
      if (filters.dateFrom) where.startTime[Op.gte] = new Date(filters.dateFrom);
      if (filters.dateTo) where.startTime[Op.lte] = new Date(filters.dateTo);
    }

    return Appointment.findAll({
      where,
      include: [
        { model: Client, as: 'client', attributes: ['id', 'name', 'phone'] },
        { model: Vehicle, as: 'vehicle', attributes: ['id', 'make', 'model', 'licensePlate'] },
        { model: Employee, as: 'employee', attributes: ['id', 'name'] },
        { model: Service, as: 'service', attributes: ['id', 'name', 'durationMinutes'] },
      ],
      order: [['startTime', 'ASC']],
    });
  }

  async getById(id) {
    const appointment = await Appointment.findByPk(id, {
      include: [
        { model: Client, as: 'client' },
        { model: Vehicle, as: 'vehicle' },
        { model: Employee, as: 'employee' },
        { model: Service, as: 'service' },
        { model: StatusHistory, as: 'statusHistory', where: { entityType: 'appointment' }, required: false },
      ],
    });
    if (!appointment) throw ApiError.notFound('Appointment not found');
    return appointment;
  }

  async create(data) {
    const [client, vehicle, employee, service] = await Promise.all([
      Client.findByPk(data.clientId),
      Vehicle.findByPk(data.vehicleId),
      Employee.findByPk(data.employeeId),
      Service.findByPk(data.serviceId),
    ]);

    if (!client) throw ApiError.badRequest('Client not found');
    if (!vehicle) throw ApiError.badRequest('Vehicle not found');
    if (!employee) throw ApiError.badRequest('Employee not found');
    if (!service) throw ApiError.badRequest('Service not found');

    if (vehicle.clientId !== data.clientId) {
      throw ApiError.badRequest('Vehicle does not belong to this client');
    }

    const startTime = new Date(data.startTime);
    const endTime = new Date(startTime.getTime() + service.durationMinutes * 60 * 1000);

    const result = await withTransaction(async (t) => {
      const overlapping = await Appointment.findOne({
        where: {
          employeeId: data.employeeId,
          status: { [Op.notIn]: ['cancelled', 'no_show'] },
          startTime: { [Op.lt]: endTime },
          endTime: { [Op.gt]: startTime },
        },
        transaction: t,
      });

      if (overlapping) {
        throw ApiError.conflict(
          'Time slot is not available. It overlaps with an existing appointment.',
          {
            existingAppointment: {
              id: overlapping.id,
              startTime: overlapping.startTime,
              endTime: overlapping.endTime,
            },
          },
        );
      }

      const appointment = await Appointment.create(
        {
          ...data,
          startTime,
          endTime,
          status: 'scheduled',
        },
        { transaction: t },
      );

      await StatusHistory.create(
        {
          entityType: 'appointment',
          entityId: appointment.id,
          fromStatus: null,
          toStatus: 'scheduled',
          changedAt: new Date(),
        },
        { transaction: t },
      );

      return appointment;
    });

    return this.getById(result.id);
  }

  async update(id, data) {
    const appointment = await Appointment.findByPk(id);
    if (!appointment) throw ApiError.notFound('Appointment not found');

    if (data.status && data.status !== appointment.status) {
      const allowed = Appointment.ALLOWED_TRANSITIONS[appointment.status] || [];
      if (!allowed.includes(data.status)) {
        throw ApiError.conflict(
          `Cannot transition from '${appointment.status}' to '${data.status}'`,
          {
            currentStatus: appointment.status,
            requestedStatus: data.status,
            allowedTransitions: allowed,
          },
        );
      }
    }

    if (data.startTime && data.startTime !== appointment.startTime.toISOString()) {
      if (['completed', 'cancelled', 'no_show'].includes(appointment.status)) {
        throw ApiError.badRequest('Cannot reschedule a completed, cancelled, or no-show appointment');
      }

      const service = await Service.findByPk(appointment.serviceId);
      const newStart = new Date(data.startTime);
      const newEnd = new Date(newStart.getTime() + service.durationMinutes * 60 * 1000);

      const overlapping = await Appointment.findOne({
        where: {
          id: { [Op.ne]: id },
          employeeId: appointment.employeeId,
          status: { [Op.notIn]: ['cancelled', 'no_show'] },
          startTime: { [Op.lt]: newEnd },
          endTime: { [Op.gt]: newStart },
        },
      });

      if (overlapping) {
        throw ApiError.conflict('New time slot is not available');
      }

      data.endTime = newEnd;
    }

    await withTransaction(async (t) => {
      const oldStatus = appointment.status;
      await appointment.update(data, { transaction: t });

      if (data.status && data.status !== oldStatus) {
        await StatusHistory.create(
          {
            entityType: 'appointment',
            entityId: id,
            fromStatus: oldStatus,
            toStatus: data.status,
            changedAt: new Date(),
          },
          { transaction: t },
        );
      }
    });

    return this.getById(id);
  }

  async cancel(id) {
    const appointment = await Appointment.findByPk(id);
    if (!appointment) throw ApiError.notFound('Appointment not found');

    const allowed = Appointment.ALLOWED_TRANSITIONS[appointment.status] || [];
    if (!allowed.includes('cancelled')) {
      throw ApiError.conflict(
        `Cannot cancel appointment with status '${appointment.status}'`,
        {
          currentStatus: appointment.status,
          requestedStatus: 'cancelled',
          allowedTransitions: allowed,
        },
      );
    }

    return this.update(id, { status: 'cancelled' });
  }

  async getAvailableSlots(date, employeeId, serviceId) {
    const service = await Service.findByPk(serviceId);
    if (!service) throw ApiError.badRequest('Service not found');

    const employee = await Employee.findByPk(employeeId);
    if (!employee) throw ApiError.badRequest('Employee not found');

    const dayStart = new Date(date);
    dayStart.setHours(8, 0, 0, 0);
    const dayEnd = new Date(date);
    dayEnd.setHours(18, 0, 0, 0);

    const appointments = await Appointment.findAll({
      where: {
        employeeId,
        status: { [Op.notIn]: ['cancelled', 'no_show'] },
        startTime: { [Op.lt]: dayEnd },
        endTime: { [Op.gt]: dayStart },
      },
      order: [['startTime', 'ASC']],
    });

    const busy = appointments.map((a) => ({
      start: new Date(a.startTime),
      end: new Date(a.endTime),
    }));

    const slots = [];
    const duration = service.durationMinutes * 60 * 1000;
    let cursor = dayStart.getTime();

    for (const interval of busy) {
      while (cursor + duration <= interval.start.getTime()) {
        slots.push({
          startTime: new Date(cursor).toISOString(),
          endTime: new Date(cursor + duration).toISOString(),
        });
        cursor += 30 * 60 * 1000;
      }
      cursor = Math.max(cursor, interval.end.getTime());
    }

    while (cursor + duration <= dayEnd.getTime()) {
      slots.push({
        startTime: new Date(cursor).toISOString(),
        endTime: new Date(cursor + duration).toISOString(),
      });
      cursor += 30 * 60 * 1000;
    }

    return slots;
  }
}

module.exports = new AppointmentService();
