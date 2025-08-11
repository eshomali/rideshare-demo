const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
});

async function initDatabase() {
    await pool.query('SELECT NOW()');
    await createTables();
}

async function createTables() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL CHECK (role IN ('rider', 'driver')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS rides (
        id SERIAL PRIMARY KEY,
        rider_id INTEGER REFERENCES users(id) NOT NULL,
        driver_id INTEGER REFERENCES users(id),
        pickup_address TEXT NOT NULL,
        dropoff_address TEXT NOT NULL,
        ride_type VARCHAR(50) NOT NULL,
        status VARCHAR(20) NOT NULL DEFAULT 'requested',
        distance_remaining DECIMAL(10, 2),
        eta_minutes INTEGER,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT valid_status CHECK (status IN ('requested', 'accepted', 'in_progress', 'completed', 'cancelled'))
      )
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS locations (
        id SERIAL PRIMARY KEY,
        ride_id INTEGER REFERENCES rides(id) NOT NULL,
        latitude DECIMAL(10, 8) NOT NULL,
        longitude DECIMAL(11, 8) NOT NULL,
        accuracy DECIMAL(6, 2),
        timestamp TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_rider_id ON rides(rider_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_locations_ride_id ON locations(ride_id)');
    
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  pool,
  initDatabase,
  query: (text, params) => pool.query(text, params),
};