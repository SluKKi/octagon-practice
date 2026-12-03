const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Client = sequelize.define('Client', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
    email: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: { isEmail: true },
    },
    phone: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { notEmpty: true },
    },
  }, {
    tableName: 'clients',
  });

  Client.associate = (models) => {
    Client.hasMany(models.Vehicle, { foreignKey: 'clientId', as: 'vehicles' });
    Client.hasMany(models.Appointment, { foreignKey: 'clientId', as: 'appointments' });
    Client.hasMany(models.WorkOrder, { foreignKey: 'clientId', as: 'workOrders' });
  };

  return Client;
};
