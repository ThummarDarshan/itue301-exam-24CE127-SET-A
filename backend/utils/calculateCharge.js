/**
 * Calculate courier charge in INR on the server.
 * Standard = 50 + 20 * weightKg
 * Express  = (50 + 20 * weightKg) * 1.5
 * Rounded to the nearest rupee.
 */
function calculateCharge(weightKg, serviceType) {
  const baseCharge = 50 + 20 * Number(weightKg);
  const finalCharge = serviceType === 'express' ? baseCharge * 1.5 : baseCharge;
  return Math.round(finalCharge);
}

module.exports = calculateCharge;
