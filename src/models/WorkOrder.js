const { DataTypes } = require('sequelize');

const WORK_ORDER_STATUSES = ['new', 'in_progress', 'completed', 'cancelled'];

const ALLOWED_TRANSITIONS = {
  new:         ['in_progress', 'cancelled'],
  in_progress: ['completed', 'cancelled'],
  completed:   [],
  cancelled:   [],
};

module.exports = (sequelize) => {
  const WorkOrder = sequelize.define('WorkOrder', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    appointmentId: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: { model: 'appointments', key: 'id' },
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
    status: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'new',
      validate: { isIn: [WORK_ORDER_STATUSES] },
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    totalPrice: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true,
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    tableName: 'work_orders',
  });

  WorkOrder.STATUSES = WORK_ORDER_STATUSES;
  WorkOrder.ALLOWED_TRANSITIONS = ALLOWED_TRANSITIONS;

  WorkOrder.associate = (models) => {
    WorkOrder.belongsTo(models.Appointment, { foreignKey: 'appointmentId', as: 'appointment' });
    WorkOrder.belongsTo(models.Client, { foreignKey: 'clientId', as: 'client' });
    WorkOrder.belongsTo(models.Vehicle, { foreignKey: 'vehicleId', as: 'vehicle' });
    WorkOrder.belongsTo(models.Employee, { foreignKey: 'employeeId', as: 'employee' });
    WorkOrder.belongsTo(models.Service, { foreignKey: 'serviceId', as: 'service' });
    WorkOrder.hasMany(models.StatusHistory, {
      foreignKey: 'entityId',
      constraints: false,
      scope: { entityType: 'work_order' },
      as: 'statusHistory',
    });
  };

  return WorkOrder;
};
