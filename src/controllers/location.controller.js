const locationService = require('../services/location.service');

class LocationController {
  async addLocation(req, res, next) {
    try {
      const location = await locationService.addLocation(req.params.id, req.body);
      res.status(201).json(location);
    } catch (error) {
      next(error);
    }
  }
  
  async getLocations(req, res, next) {
    try {
      const locations = await locationService.getLocations(req.params.id);
      res.json(locations);
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new LocationController();