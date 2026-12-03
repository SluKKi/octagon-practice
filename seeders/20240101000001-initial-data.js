module.exports = {
  async up(queryInterface) {
    const now = new Date();

    const insertIfEmpty = async (table, rows) => {
      const [existing] = await queryInterface.sequelize.query(`SELECT COUNT(*) AS count FROM ${table}`);
      if (Number(existing[0].count) === 0) {
        await queryInterface.bulkInsert(table, rows);
      }
    };

    await insertIfEmpty('services', [
      { id: 1, name: 'Oil Change', description: 'Engine oil and filter replacement', durationMinutes: 30, price: 2500.00, active: 1, createdAt: now, updatedAt: now },
      { id: 2, name: 'Brake Inspection', description: 'Full brake system inspection and diagnostics', durationMinutes: 45, price: 1500.00, active: 1, createdAt: now, updatedAt: now },
      { id: 3, name: 'Tire Rotation', description: 'Rotate and balance all tires', durationMinutes: 40, price: 2000.00, active: 1, createdAt: now, updatedAt: now },
      { id: 4, name: 'Full Diagnostics', description: 'Complete vehicle computer diagnostics', durationMinutes: 60, price: 3500.00, active: 1, createdAt: now, updatedAt: now },
      { id: 5, name: 'AC Service', description: 'Air conditioning system check and recharge', durationMinutes: 90, price: 5000.00, active: 1, createdAt: now, updatedAt: now },
    ]);

    await insertIfEmpty('employees', [
      { id: 1, name: 'Ivanov Alexei', specialization: 'Engine specialist', active: 1, createdAt: now, updatedAt: now },
      { id: 2, name: 'Petrov Sergei', specialization: 'Electrical systems', active: 1, createdAt: now, updatedAt: now },
      { id: 3, name: 'Sidorov Dmitry', specialization: 'General maintenance', active: 1, createdAt: now, updatedAt: now },
    ]);

    await insertIfEmpty('clients', [
      { id: 1, name: 'Anna Kuznetsova', email: 'anna@example.com', phone: '+7-900-111-2233', createdAt: now, updatedAt: now },
      { id: 2, name: 'Boris Volkov', email: 'boris@example.com', phone: '+7-900-444-5566', createdAt: now, updatedAt: now },
    ]);

    await insertIfEmpty('vehicles', [
      { id: 1, clientId: 1, make: 'Toyota', model: 'Camry', year: 2020, licensePlate: 'A123BC77', vin: 'JT2BF22K1W0123456', createdAt: now, updatedAt: now },
      { id: 2, clientId: 2, make: 'Hyundai', model: 'Solaris', year: 2019, licensePlate: 'B456DE99', vin: 'KMHCT41CADU123456', createdAt: now, updatedAt: now },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('vehicles', null, {});
    await queryInterface.bulkDelete('clients', null, {});
    await queryInterface.bulkDelete('employees', null, {});
    await queryInterface.bulkDelete('services', null, {});
  },
};
