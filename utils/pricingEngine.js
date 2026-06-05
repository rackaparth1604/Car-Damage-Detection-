import PartsCatalog from '../models/PartsCatalog.js';

/**
 * Calculates the estimated repair cost for the damages detected.
 * Uses a single compound indexed query for fast <200ms latency.
 *
 * @param {Array} damagesDetected - Array of damage objects from AI service
 * @param {String} vehicleModel - The model of the vehicle to match parts
 * @returns {Promise<Object>} { estimatedTotalCost, requiresManualReview }
 */
export const calculateRepairCost = async (damagesDetected, vehicleModel) => {
  if (!damagesDetected || damagesDetected.length === 0) {
    return { estimatedTotalCost: 0, requiresManualReview: false };
  }

  // Extract unique part names
  const partNames = [...new Set(damagesDetected.map((d) => d.part))];

  // Fetch all matching parts in a single, fast query
  const partsInCatalog = await PartsCatalog.find({
    carModel: vehicleModel,
    part: { $in: partNames },
  }).lean();

  // Create a fast O(1) lookup dictionary
  const catalogDict = {};
  partsInCatalog.forEach((item) => {
    catalogDict[item.part] = item;
  });

  let estimatedTotalCost = 0;
  let requiresManualReview = false;

  for (const damage of damagesDetected) {
    const catalogItem = catalogDict[damage.part];

    if (!catalogItem) {
      // Part not found in catalog, flag for manual review
      requiresManualReview = true;
      continue;
    }

    if (damage.severity === 'high' || damage.damageType === 'shattered_glass') {
      estimatedTotalCost += catalogItem.baseReplaceCost;
    } else if (damage.severity === 'low' || damage.severity === 'medium') {
      estimatedTotalCost += catalogItem.baseRepairCost;
    }
  }

  return { estimatedTotalCost, requiresManualReview };
};
