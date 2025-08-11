const { EARTH_RADIUS_KM } = require('./constants');

// Haversine formula distance calulator
function calculateDistance(lat1, lon1, lat2, lon2) {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

function calculateAverageSpeed(locations) {
  if (locations.length < 2) return 0;
  
  let totalDistance = 0;
  let totalTime = 0;
  
  for (let i = 1; i < locations.length; i++) {
    const distance = calculateDistance(
      locations[i - 1].latitude,
      locations[i - 1].longitude,
      locations[i].latitude,
      locations[i].longitude
    );
    
    const timeDiff = (new Date(locations[i].timestamp) - new Date(locations[i - 1].timestamp)) / 1000 / 3600; // hours
    
    totalDistance += distance;
    totalTime += timeDiff;
  }
  
  return totalTime > 0 ? totalDistance / totalTime : 0; // km/h
}

function calculateETA(distanceKm, speedKmh) {
  if (speedKmh <= 0) return null;
  return Math.round((distanceKm / speedKmh) * 60); // minutes
}

module.exports = {
  calculateDistance,
  calculateAverageSpeed,
  calculateETA
};