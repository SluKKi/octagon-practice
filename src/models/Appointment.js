const { DataTypes } = require('sequelize');

const APPOINTMENT_STATUSES = ['scheduled', 'confirmed', 'in_progress', 'completed', 'cancelled', 'no_show'];

const ALLOWED_TRANSITIONS = {
  scheduled:   ['confirmed', 'cancelled', 'no_show'],
  confirmed:   ['in_progress', 'cancelled', 'no_show'],
  in_progress: ['completed', 'cancelled'],
  completed:   [],
  cancelled:   [],
  no_show:     [],
};

module.exports = (sequelize) => {
  const Appointment = sequelize.define('Appointment', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    clientId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'clients', key: 'id' },
    },
    vehicleId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'vehicles', key: 'id' },
    },
    employeeId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'employees', key: 'id' },
    },
    serviceId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: 'services', key: 'id' },
    },
    startTime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    endTime: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'scheduled',
      validate: { isIn: [APPOINTMENT_STATUSES] },
    },
    notes: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  }, {
    tableName: 'appointments',
  });

  Appointment.STATUSES = APPOINTMENT_STATUSES;
  Appointment.ALLOWED_TRANSITIONS = ALLOWED_TRANSITIONS;

  Appointment.associate = (models) => {
    Appointment.belongsTo(models.Client, { foreignKey: 'clientId', as: 'client' });
    Appointment.belongsTo(models.Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
    Appointment.belongsTo(models.Employee, { foreignKey: 'employeeId', as: 'employee' });
    Appointment.belongsTo(models.Service, { foreignKey: 'serviceId', as: 'service' });
    Appointment.hasMany(models.WorkOrder, { foreignKey: 'appointmentId', as: 'workOrders' });
    Appointment.hasMany(models.StatusHistory, {
      foreignKey: 'entityId',
      constraints: false,
      scope: { entityType: 'appointment' },
      as: 'statusHistory',
    });
  };

  return Appointment;
};
