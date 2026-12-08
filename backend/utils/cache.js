const NodeCache = require('node-cache');

// Cache hubs for 60 seconds
const hubCache = new NodeCache({ stdTTL: 60 });

module.exports = hubCache;
