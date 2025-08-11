const { z } = require('zod');
const { RIDE_TYPES } = require('../utils/constants');

const createRideSchema = z.object({
  pickup_address: z.string().min(5, 'Pickup address is required'),
  dropoff_address: z.string().min(5, 'Dropoff address is required'),
  ride_type: z.enum([RIDE_TYPES.STANDARD, RIDE_TYPES.PREMIUM], {
    errorMap: () => ({ message: 'Ride type must be standard or premium' })
  })
});

const locationUpdateSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  timestamp: z.string().datetime(),
  accuracy: z.number().optional()
});

module.exports = {
  createRideSchema,
  locationUpdateSchema
};