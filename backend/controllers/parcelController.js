const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const calculateCharge = require('../utils/calculateCharge');
const generateTrackingId = require('../utils/generateTrackingId');
const parcelEvents = require('../events/parcelEvents');

// Allowed sequential status transitions
const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

/**
 * POST /api/v1/parcels
 * Book a new parcel for the logged-in customer.
 */
async function bookParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    // Ensure selected origin hub exists and is operational
    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(400).json({ message: 'Selected origin hub does not exist.' });
    }

    if (!hub.isOperational) {
      return res.status(400).json({
        message: 'Selected origin hub is currently non-operational. Please choose an operational hub.',
      });
    }

    // Calculate charge on the server (never trust client charge)
    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user._id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: Number(weightKg),
      serviceType,
      charge,
      status: 'booked',
    });

    await parcel.populate('originHubId', 'name city pincode isOperational');

    // Emit parcel-booked asynchronously without delaying the HTTP response
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: req.user.email,
    });

    res.status(201).json({
      message: 'Parcel booked successfully.',
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/parcels/my
 * Get all parcels belonging to the logged-in customer (optionally filtered by ?status=).
 */
async function getMyParcels(req, res, next) {
  try {
    const filter = { customerId: req.user._id };

    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    const parcels = await Parcel.find(filter)
      .populate('originHubId', 'name city pincode isOperational')
      .sort({ createdAt: -1 });

    res.status(200).json({ parcels });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/parcels
 * Get all parcels across customers for Agent Panel.
 */
async function getAllParcels(_req, res, next) {
  try {
    const parcels = await Parcel.find()
      .populate('originHubId', 'name city pincode isOperational')
      .populate('customerId', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json({ parcels });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancel a parcel if the requester owns it and its status is 'booked'.
 */
async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    if (parcel.customerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only cancel your own parcels.' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        message: `Cannot cancel parcel because its status is already "${parcel.status}".`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode isOperational');

    res.status(200).json({
      message: 'Parcel cancelled successfully.',
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/parcels/:id/status
 * Advance parcel status strictly in order:
 * booked -> in-transit -> out-for-delivery -> delivered
 */
async function updateParcelStatus(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);

    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found.' });
    }

    const allowedNextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!allowedNextStatus) {
      return res.status(400).json({
        message: `Parcel with status "${parcel.status}" cannot be updated further.`,
      });
    }

    const requestedStatus = req.body?.status;
    if (requestedStatus && requestedStatus !== allowedNextStatus) {
      return res.status(400).json({
        message: `Invalid status transition from "${parcel.status}" to "${requestedStatus}". Next valid status is "${allowedNextStatus}".`,
      });
    }

    parcel.status = allowedNextStatus;
    await parcel.save();
    await parcel.populate('originHubId', 'name city pincode isOperational');
    await parcel.populate('customerId', 'name email phone');

    res.status(200).json({
      message: `Parcel status updated to "${parcel.status}".`,
      parcel,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  bookParcel,
  getMyParcels,
  getAllParcels,
  cancelParcel,
  updateParcelStatus,
};
