const { Router } = require('express');
const authRoutes = require('./auth.routes');
const rideRoutes = require('./ride.routes');
const router = Router();

router.use('/auth', authRoutes);
router.use('/rides', rideRoutes);

module.exports = router;