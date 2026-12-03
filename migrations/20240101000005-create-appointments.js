module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('appointments', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      clientId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'clients', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      vehicleId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'vehicles', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      employeeId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'employees', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      serviceId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'services', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'RESTRICT',
      },
      startTime: { type: Sequelize.DATE, allowNull: false },
      endTime: { type: Sequelize.DATE, allowNull: false },
      status: { type: Sequelize.STRING, allowNull: false, defaultValue: 'scheduled' },
      notes: { type: Sequelize.TEXT, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('appointments');
  },
};
