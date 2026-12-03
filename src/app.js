require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const errorHandler = require('./middlewares/errorHandler');

const clientsRouter = require('./routes/clients.routes');
const appointmentsRouter = require('./routes/appointments.routes');
const workOrdersRouter = require('./routes/workOrders.routes');

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
}));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    name: 'Service CRM API',
    endpoints: [
      '/api/clients',
      '/api/appointments',
      '/api/work-orders',
    ],
  });
});

app.use('/api/clients', clientsRouter);
app.use('/api/appointments', appointmentsRouter);
app.use('/api/work-orders', workOrdersRouter);

app.use((req, res) => {
  res.status(404).json({
    error: {
      message: `Cannot ${req.method} ${req.originalUrl}`,
    },
  });
});

app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3000;
  sequelize.sync().then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  });
}

module.exports = app;
