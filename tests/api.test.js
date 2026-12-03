const request = require('supertest');

process.env.NODE_ENV = 'test';

const app = require('../src/app');
const { sequelize, Client, Vehicle, Service, Employee } = require('../src/models');

beforeAll(async () => {
  await sequelize.sync({ force: true });

  await Service.bulkCreate([
    { id: 1, name: 'Oil Change', durationMinutes: 30, price: 2500 },
    { id: 2, name: 'Brake Inspection', durationMinutes: 45, price: 1500 },
  ]);
  await Employee.bulkCreate([
    { id: 1, name: 'Ivanov Alexei', specialization: 'Engine' },
    { id: 2, name: 'Petrov Sergei', specialization: 'Electric' },
  ]);
});

afterAll(async () => {
  await sequelize.close();
});

describe('Clients API', () => {
  let clientId;

  test('POST /api/clients — create client', async () => {
    const res = await request(app)
      .post('/api/clients')
      .send({ name: 'Test Client', phone: '+7-999-000-1111', email: 'test@test.com' });

    expect(res.status).toBe(201);
    expect(res.body.data).toHaveProperty('id');
    expect(res.body.data.name).toBe('Test Client');
    clientId = res.body.data.id;
  });

  test('POST /api/clients — validation error', async () => {
    const res = await request(app)
      .post('/api/clients')
      .send({ email: 'test@test.com' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  test('GET /api/clients?search=Test', async () => {
    const res = await request(app).get('/api/clients?search=Test');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/clients/:id', async () => {
    const res = await request(app).get(`/api/clients/${clientId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(clientId);
  });

  test('GET /api/clients/:id — not found', async () => {
    const res = await request(app).get('/api/clients/9999');
    expect(res.status).toBe(404);
  });

  test('PATCH /api/clients/:id — update', async () => {
    const res = await request(app)
      .patch(`/api/clients/${clientId}`)
      .send({ name: 'Updated Client' });

    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe('Updated Client');
  });
});

describe('Vehicles API', () => {
  let clientId;

  beforeAll(async () => {
    const c = await Client.create({ name: 'Vehicle Owner', phone: '+7-111-222-3333' });
    clientId = c.id;
  });

  test('POST /api/clients/:id/vehicles — add vehicle', async () => {
    const res = await request(app)
      .post(`/api/clients/${clientId}/vehicles`)
      .send({ make: 'BMW', model: 'X5', year: 2021, licensePlate: 'C789GH50' });

    expect(res.status).toBe(201);
    expect(res.body.data.make).toBe('BMW');
  });

  test('GET /api/clients/:id/vehicles', async () => {
    const res = await request(app).get(`/api/clients/${clientId}/vehicles`);
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(1);
  });

  test('POST /api/clients/:id/vehicles — client not found', async () => {
    const res = await request(app)
      .post('/api/clients/9999/vehicles')
      .send({ make: 'BMW', model: 'X5', licensePlate: 'Z000ZZ00' });

    expect(res.status).toBe(404);
  });
});

describe('Appointments API', () => {
  let clientId, vehicleId, appointmentId;

  beforeAll(async () => {
    const c = await Client.create({ name: 'Appt Client', phone: '+7-333-444-5555' });
    clientId = c.id;
    const v = await Vehicle.create({ clientId, make: 'Audi', model: 'A4', licensePlate: 'D111EF77' });
    vehicleId = v.id;
  });

  test('POST /api/appointments — create', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const res = await request(app)
      .post('/api/appointments')
      .send({
        clientId,
        vehicleId,
        employeeId: 1,
        serviceId: 1,
        startTime: tomorrow.toISOString(),
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('scheduled');
    appointmentId = res.body.data.id;
  });

  test('POST /api/appointments — overlap detection', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 15, 0, 0);

    const res = await request(app)
      .post('/api/appointments')
      .send({
        clientId,
        vehicleId,
        employeeId: 1,
        serviceId: 1,
        startTime: tomorrow.toISOString(),
      });

    expect(res.status).toBe(409);
  });

  test('POST /api/appointments — different employee, same time OK', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const res = await request(app)
      .post('/api/appointments')
      .send({
        clientId,
        vehicleId,
        employeeId: 2,
        serviceId: 1,
        startTime: tomorrow.toISOString(),
      });

    expect(res.status).toBe(201);
  });

  test('GET /api/appointments', async () => {
    const res = await request(app).get('/api/appointments');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/appointments — filter by employee', async () => {
    const res = await request(app).get('/api/appointments?employeeId=1');
    expect(res.status).toBe(200);
    res.body.data.forEach((a) => expect(a.employeeId).toBe(1));
  });

  test('GET /api/appointments/available', async () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const res = await request(app).get(
      `/api/appointments/available?date=${tomorrow.toISOString().split('T')[0]}&employeeId=1&serviceId=1`,
    );
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('PATCH /api/appointments/:id — change status', async () => {
    const res = await request(app)
      .patch(`/api/appointments/${appointmentId}`)
      .send({ status: 'confirmed' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('confirmed');
  });

  test('PATCH /api/appointments/:id — invalid transition', async () => {
    const res = await request(app)
      .patch(`/api/appointments/${appointmentId}`)
      .send({ status: 'scheduled' });

    expect(res.status).toBe(409);
  });

  test('POST /api/appointments/:id/cancel', async () => {
    const res = await request(app)
      .post(`/api/appointments/${appointmentId}/cancel`);

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('cancelled');
  });

  test('POST /api/appointments/:id/cancel — already cancelled', async () => {
    const res = await request(app)
      .post(`/api/appointments/${appointmentId}/cancel`);

    expect(res.status).toBe(409);
  });
});

describe('Work Orders API', () => {
  let clientId, vehicleId, appointmentId, workOrderId;

  beforeAll(async () => {
    const c = await Client.create({ name: 'WO Client', phone: '+7-666-777-8888' });
    clientId = c.id;
    const v = await Vehicle.create({ clientId, make: 'Mercedes', model: 'C200', licensePlate: 'F222GH99' });
    vehicleId = v.id;

    const dayAfter = new Date();
    dayAfter.setDate(dayAfter.getDate() + 2);
    dayAfter.setHours(14, 0, 0, 0);

    const res = await request(app)
      .post('/api/appointments')
      .send({
        clientId,
        vehicleId,
        employeeId: 1,
        serviceId: 2,
        startTime: dayAfter.toISOString(),
      });
    appointmentId = res.body.data.id;
  });

  test('POST /api/work-orders — from appointment', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .send({ appointmentId });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('new');
    expect(res.body.data.appointmentId).toBe(appointmentId);
    workOrderId = res.body.data.id;
  });

  test('POST /api/work-orders — duplicate from same appointment', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .send({ appointmentId });

    expect(res.status).toBe(409);
  });

  test('POST /api/work-orders — manual creation', async () => {
    const res = await request(app)
      .post('/api/work-orders')
      .send({
        clientId,
        vehicleId,
        employeeId: 2,
        serviceId: 1,
        description: 'Walk-in oil change',
      });

    expect(res.status).toBe(201);
  });

  test('GET /api/work-orders', async () => {
    const res = await request(app).get('/api/work-orders');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
  });

  test('GET /api/work-orders?status=new', async () => {
    const res = await request(app).get('/api/work-orders?status=new');
    expect(res.status).toBe(200);
    res.body.data.forEach((wo) => expect(wo.status).toBe('new'));
  });

  test('PATCH /api/work-orders/:id/status — to in_progress', async () => {
    const res = await request(app)
      .patch(`/api/work-orders/${workOrderId}/status`)
      .send({ status: 'in_progress' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('in_progress');
  });

  test('PATCH /api/work-orders/:id/status — to completed', async () => {
    const res = await request(app)
      .patch(`/api/work-orders/${workOrderId}/status`)
      .send({ status: 'completed', comment: 'All done' });

    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('completed');
    expect(res.body.data.completedAt).toBeTruthy();
  });

  test('PATCH /api/work-orders/:id/status — invalid transition from completed', async () => {
    const res = await request(app)
      .patch(`/api/work-orders/${workOrderId}/status`)
      .send({ status: 'in_progress' });

    expect(res.status).toBe(409);
    expect(res.body.error.details.allowedTransitions).toEqual([]);
  });

  test('GET /api/work-orders/:id — includes status history', async () => {
    const res = await request(app).get(`/api/work-orders/${workOrderId}`);
    expect(res.status).toBe(200);
    expect(res.body.data.statusHistory.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Race condition protection', () => {
  let clientId, vehicleId;

  beforeAll(async () => {
    const c = await Client.create({ name: 'Race Client', phone: '+7-000-111-2222' });
    clientId = c.id;
    const v = await Vehicle.create({ clientId, make: 'Kia', model: 'Rio', licensePlate: 'R333ST77' });
    vehicleId = v.id;
  });

  test('Two parallel appointment requests for same slot — only one succeeds', async () => {
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(11, 0, 0, 0);

    const payload = {
      clientId,
      vehicleId,
      employeeId: 1,
      serviceId: 1,
      startTime: nextWeek.toISOString(),
    };

    const [res1, res2] = await Promise.all([
      request(app).post('/api/appointments').send(payload),
      request(app).post('/api/appointments').send(payload),
    ]);

    const statuses = [res1.status, res2.status].sort();
    expect(statuses).toEqual([201, 409]);
  });
});
