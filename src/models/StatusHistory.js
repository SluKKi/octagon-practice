const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const StatusHistory = sequelize.define('StatusHistory', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    entityType: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: { isIn: [['appointment', 'work_order']] },
    },
    entityId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    fromStatus: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    toStatus: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    changedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    comment: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  }, {
    tableName: 'status_history',
    timestamps: false,
  });

  return StatusHistory;
};
