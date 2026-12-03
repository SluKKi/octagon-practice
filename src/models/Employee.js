const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Employee = sequelize.define('Employee', {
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
    specialization: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
  }, {
    tableName: 'employees',
  });

  Employee.associate = (models) => {
    Employee.hasMany(models.Appointment, { foreignKey: 'employeeId', as: 'appointments' });
    Employee.hasMany(models.WorkOrder, { foreignKey: 'employeeId', as: 'workOrders' });
  };

  return Employee;
};
