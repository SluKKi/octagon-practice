module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('status_history', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      entityType: { type: Sequelize.STRING, allowNull: false },
      entityId: { type: Sequelize.INTEGER, allowNull: false },
      fromStatus: { type: Sequelize.STRING, allowNull: true },
      toStatus: { type: Sequelize.STRING, allowNull: false },
      changedAt: { type: Sequelize.DATE, allowNull: false, defaultValue: Sequelize.literal('CURRENT_TIMESTAMP') },
      comment: { type: Sequelize.STRING, allowNull: true },
    });

    await queryInterface.addIndex('status_history', ['entityType', 'entityId']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('status_history');
  },
};
