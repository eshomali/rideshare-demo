const db = require('../config/database');
const { RIDE_STATUS, ROLES } = require('../utils/constants');
const { calculateDistance, calculateAverageSpeed, calculateETA } = require('../utils/calculations');

class RideService {
  async createRide(riderId, rideData) {
    const { pickup_address, dropoff_address, ride_type } = rideData;
    
    const result = await db.query(
      'INSERT INTO rides (rider_id, pickup_address, dropoff_address, ride_type, status) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [riderId, pickup_address, dropoff_address, ride_type, RIDE_STATUS.REQUESTED]
    );
    
    return result.rows[0];
  }
  
  async acceptRide(rideId, driverId) {
    const ride = await this.getRide(rideId);
    
    if (ride.status !== RIDE_STATUS.REQUESTED) {
      throw { type: 'ValidationError', message: 'Ride cannot be accepted in current status' };
    }
    
    const result = await db.query(
      'UPDATE rides SET driver_id = $1, status = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [driverId, RIDE_STATUS.ACCEPTED, rideId]
    );
    
    return result.rows[0];
  }
  
  async updateRideStatus(rideId, userId, userRole, newStatus) {
    const ride = await this.getRide(rideId);

    if (userRole === ROLES.DRIVER && ride.driver_id !== userId) {
      throw { type: 'UnauthorizedError', message: 'You are not the driver for this ride' };
    }
    
    if (userRole === ROLES.RIDER && ride.rider_id !== userId) {
      throw { type: 'UnauthorizedError', message: 'You are not the rider for this ride' };
    }

    const validTransitions = {
      [RIDE_STATUS.ACCEPTED]: [RIDE_STATUS.IN_PROGRESS, RIDE_STATUS.CANCELLED],
      [RIDE_STATUS.IN_PROGRESS]: [RIDE_STATUS.COMPLETED, RIDE_STATUS.CANCELLED],
      [RIDE_STATUS.REQUESTED]: [RIDE_STATUS.CANCELLED]
    };
    
    if (!validTransitions[ride.status]?.includes(newStatus)) {
      throw { type: 'ValidationError', message: 'Invalid status transition' };
    }
    
    const result = await db.query(
      'UPDATE rides SET status = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 RETURNING *',
      [newStatus, rideId]
    );
    
    return result.rows[0];
  }
  
  async getRide(rideId) {
    const result = await db.query('SELECT * FROM rides WHERE id = $1', [rideId]);
    
    if (result.rows.length === 0) {
      throw { type: 'NotFoundError', message: 'Ride not found' };
    }
    
    const ride = result.rows[0];

    if (ride.status === RIDE_STATUS.IN_PROGRESS) {
      const locationResult = await db.query(
        'SELECT * FROM locations WHERE ride_id = $1 ORDER BY timestamp DESC LIMIT 3',
        [rideId]
      );
      
      if (locationResult.rows.length > 0) {
        ride.last_location = locationResult.rows[0];

        if (locationResult.rows.length >= 2) {
          const avgSpeed = calculateAverageSpeed(locationResult.rows.reverse());
          
          const remainingDistance = 10; //arbitrary
          const eta = calculateETA(remainingDistance, avgSpeed);
          
          ride.distance_remaining = remainingDistance;
          ride.eta_minutes = eta;
        }
      }
    }
    
    return ride;
  }
}

module.exports = new RideService();