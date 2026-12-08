const mongoose = require('mongoose');

/**
 * Validate parcel booking request body before reaching the controller.
 */
function validateParcel(req, res, next) {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;
  const errors = [];

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    errors.push('A valid originHubId is required.');
  }

  if (!destinationCity || typeof destinationCity !== 'string' || destinationCity.trim().length < 2) {
    errors.push('Destination city must be at least 2 characters.');
  }

  const parsedWeight = Number(weightKg);
  if (Number.isNaN(parsedWeight) || parsedWeight < 0.1) {
    errors.push('Weight must be a number of at least 0.1 kg.');
  }

  if (!['Standard', 'Express'].includes(serviceType)) {
    errors.push('Service type must be either Standard or Express.');
  }

  if (errors.length > 0) {
    return res.status(400).json({
      message: errors[0],
      errors,
    });
  }

  next();
}

module.exports = validateParcel;
