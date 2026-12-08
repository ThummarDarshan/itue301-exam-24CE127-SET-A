const EventEmitter = require('events');

/**
 * Custom EventEmitter class for Pahonch domain events.
 */
class ParcelEventEmitter extends EventEmitter {}

const parcelEvents = new ParcelEventEmitter();

module.exports = parcelEvents;
