const Hub = require('../models/Hub');
const hubCache = require('../utils/cache');

const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * Return all hubs with 60-second node-cache (X-Cache: HIT | MISS).
 */
async function getHubs(_req, res, next) {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.setHeader('X-Cache', 'HIT');
      return res.status(200).json({ hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);

    res.setHeader('X-Cache', 'MISS');
    return res.status(200).json({ hubs });
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/hubs/:id
 * Toggle or update hub operational status (Agent only) and invalidate hubs cache.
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

    // Invalidate cached hub list so next GET /api/v1/hubs fetches fresh data
    hubCache.del(HUBS_CACHE_KEY);

    res.status(200).json({
      message: `Hub "${hub.name}" is now ${hub.isOperational ? 'operational' : 'non-operational'}.`,
      hub,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getHubs, updateHubStatus };
