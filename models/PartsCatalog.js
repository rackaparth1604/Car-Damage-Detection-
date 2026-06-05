import mongoose from 'mongoose';

const partsCatalogSchema = new mongoose.Schema(
  {
    carModel: {
      type: String,
      required: true,
      trim: true,
    },
    part: {
      type: String,
      required: true,
      trim: true,
    },
    baseRepairCost: {
      type: Number,
      required: true,
      min: 0,
    },
    baseReplaceCost: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { timestamps: true }
);

// Compound index for fast O(1)/O(logN) lookup during pricing calculations (<200ms)
partsCatalogSchema.index({ carModel: 1, part: 1 }, { unique: true });

const PartsCatalog = mongoose.model('PartsCatalog', partsCatalogSchema);

export default PartsCatalog;
