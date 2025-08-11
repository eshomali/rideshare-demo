require('dotenv').config();
const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({
  host: config.database.host,
  port: config.database.port,
  database: config.database.name,
  user: config.database.user,
  password: config.database.password,
});

async function migrate() {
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

    await client.query('CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_rider_id ON rides(rider_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_rides_driver_id ON rides(driver_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_locations_ride_id ON locations(ride_id)');
    await client.query('CREATE INDEX IF NOT EXISTS idx_locations_timestamp ON locations(ride_id, timestamp DESC)');

    await client.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $ language 'plpgsql';
    `);

    await client.query(`
      DO $
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at'
        ) THEN
          CREATE TRIGGER update_users_updated_at
            BEFORE UPDATE ON users
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        END IF;
        
        IF NOT EXISTS (
          SELECT 1 FROM pg_trigger WHERE tgname = 'update_rides_updated_at'
        ) THEN
          CREATE TRIGGER update_rides_updated_at
            BEFORE UPDATE ON rides
            FOR EACH ROW
            EXECUTE FUNCTION update_updated_at_column();
        END IF;
      END $;
    `);
    
    await client.query('COMMIT');
    
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error.message);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run migration
if (require.main === module) {
  migrate()
    .then(async () => {
      process.exit(0);
    })
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

module.exports = { migrate };