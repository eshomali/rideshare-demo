const { Router } = require('express');
const rideController = require('../controllers/ride.controller');
const locationController = require('../controllers/location.controller');
const { authenticate, authorize } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { createRideSchema, locationUpdateSchema } = require('../validators/ride.validator');
const { ROLES } = require('../utils/constants');
const router = Router();

router.use(authenticate);
router.post('/', authorize(ROLES.RIDER), validate(createRideSchema), rideController.createRide);
router.get('/:id', rideController.getRide);
router.patch('/:id/accept', authorize(ROLES.DRIVER), rideController.acceptRide);
router.patch('/:id/start', authorize(ROLES.DRIVER), rideController.startRide);
router.patch('/:id/complete', authorize(ROLES.DRIVER), rideController.completeRide);
router.patch('/:id/cancel', rideController.cancelRide);
router.post('/:id/locations', authorize(ROLES.DRIVER), validate(locationUpdateSchema), locationController.addLocation);
router.get('/:id/locations', locationController.getLocations);

module.exports = router;