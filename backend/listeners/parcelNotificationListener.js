const parcelEvents = require('../events/parcelEvents');

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Asynchronous listener for parcel-booked events.
 * Runs in the background with a 2-second simulated notification delay.
 */
parcelEvents.on('parcel-booked', async (payload) => {
  const startTimestamp = new Date().toISOString();
  console.log(
    `[Notification Start] ${startTimestamp} | Sending booking confirmation to ${payload.customerEmail} for ${payload.trackingId} (${payload.destinationCity})`
  );

  try {
    await delay(2000);

    const completionTimestamp = new Date().toISOString();
    console.log(
      `[Notification Complete] ${completionTimestamp} | Confirmation sent to ${payload.customerEmail} for ${payload.trackingId}`
    );
  } catch (error) {
    console.error(
      `[Notification Error] Failed for ${payload?.trackingId}: ${error.message}`
    );
  }
});

module.exports = parcelEvents;
