const rideService = require('../services/ride.service');
const { RIDE_STATUS } = require('../utils/constants');

class RideController {
  async createRide(req, res, next) {
    try {
      const ride = await rideService.createRide(req.user.id, req.body);
      res.status(201).json(ride);
    } catch (error) {
      next(error);
    }
  }
  
  async acceptRide(req, res, next) {
    try {
      const ride = await rideService.acceptRide(req.params.id, req.user.id);
      res.json(ride);
    } catch (error) {
      next(error);
    }
  }
  
  async startRide(req, res, next) {
    try {
      const ride = await rideService.updateRideStatus(
        req.params.id,
        req.user.id,
        req.user.role,
        RIDE_STATUS.IN_PROGRESS
      );
      res.json(ride);
    } catch (error) {
      next(error);
    }
  }
  
  async completeRide(req, res, next) {
    try {
      const ride = await rideService.updateRideStatus(
        req.params.id,
        req.user.id,
        req.user.role,
        RIDE_STATUS.COMPLETED
      );
      res.json(ride);
    } catch (error) {
      next(error);
    }
  }
  
  async cancelRide(req, res, next) {
    try {
      const ride = await rideService.updateRideStatus(
        req.params.id,
        req.user.id,
        req.user.role,
        RIDE_STATUS.CANCELLED
      );
      res.json(ride);
    } catch (error) {
      next(error);
    }
  }
  
  async getRide(req, res, next) {
    try {
      const ride = await rideService.getRide(req.params.id);
      res.json(ride);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RideController();