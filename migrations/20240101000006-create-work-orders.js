module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('work_orders', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      appointmentId: {
        type: Sequelize.INTEGER, allowNull: true,
        references: { model: 'appointments', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'SET NULL',
      },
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
      status: { type: Sequelize.STRING, allowNull: false, defaultValue: 'new' },
      description: { type: Sequelize.TEXT, allowNull: true },
      totalPrice: { type: Sequelize.DECIMAL(10, 2), allowNull: true },
      completedAt: { type: Sequelize.DATE, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('work_orders');
  },
};
