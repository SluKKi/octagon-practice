const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Vehicle = sequelize.define('Vehicle', {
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
    make: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    model: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    year: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    licensePlate: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    vin: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    tableName: 'vehicles',
  });

  Vehicle.associate = (models) => {
    Vehicle.belongsTo(models.Client, { foreignKey: 'clientId', as: 'client' });
    Vehicle.hasMany(models.Appointment, { foreignKey: 'vehicleId', as: 'appointments' });
    Vehicle.hasMany(models.WorkOrder, { foreignKey: 'vehicleId', as: 'workOrders' });
  };

  return Vehicle;
};
