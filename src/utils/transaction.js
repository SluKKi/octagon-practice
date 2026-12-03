const { sequelize } = require('../models');

let lockPromise = Promise.resolve();

async function withTransaction(fn) {
  const dialect = sequelize.getDialect();

  if (dialect === 'sqlite') {
    const previous = lockPromise;
    let release;
    lockPromise = new Promise((resolve) => {
      release = resolve;
    });

    await previous;
    try {
      return await sequelize.transaction(fn);
    } finally {
      release();
    }
  }

  return sequelize.transaction(fn);
}

module.exports = { withTransaction };
