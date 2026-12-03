module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('vehicles', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      clientId: {
        type: Sequelize.INTEGER, allowNull: false,
        references: { model: 'clients', key: 'id' },
        onUpdate: 'CASCADE', onDelete: 'CASCADE',
      },
      make: { type: Sequelize.STRING, allowNull: false },
      model: { type: Sequelize.STRING, allowNull: false },
      year: { type: Sequelize.INTEGER, allowNull: true },
      licensePlate: { type: Sequelize.STRING, allowNull: false },
      vin: { type: Sequelize.STRING, allowNull: true },
      createdAt: { type: Sequelize.DATE, allowNull: false },
      updatedAt: { type: Sequelize.DATE, allowNull: false },
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('vehicles');
  },
};
