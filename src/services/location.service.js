const db = require('../config/database');

class LocationService {
  async addLocation(rideId, locationData) {
    const { latitude, longitude, timestamp, accuracy } = locationData;
    
    const result = await db.query(
      'INSERT INTO locations (ride_id, latitude, longitude, timestamp, accuracy) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [rideId, latitude, longitude, timestamp, accuracy]
    );
    
    return result.rows[0];
  }
  
  async getLocations(rideId) {
    const result = await db.query(
      'SELECT * FROM locations WHERE ride_id = $1 ORDER BY timestamp ASC',
      [rideId]
    );
    
    return result.rows;
  }
}

module.exports = new LocationService();