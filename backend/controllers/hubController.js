const Hub = require('../models/Hub');

/**
 * GET /api/v1/hubs
 * Return all hubs sorted by name.
 */
async function getHubs(_req, res, next) {
  try {
    const hubs = await Hub.find().sort({ name: 1 });
    res.status(200).json({ hubs });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Toggle or update hub operational status (Agent only).
 */
async function updateHubStatus(req, res, next) {
  try {
    const { id } = req.params;
    const hub = await Hub.findById(id);

    if (!hub) {
      return res.status(404).json({ message: 'Hub not found.' });
    }

    if (typeof req.body.isOperational === 'boolean') {
      hub.isOperational = req.body.isOperational;
    } else {
      hub.isOperational = !hub.isOperational;
    }

    await hub.save();

    res.status(200).json({
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getHubs, updateHubStatus };
