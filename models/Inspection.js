import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    angle: {
      type: String,
      required: [true, 'Image angle is required'],
      trim: true,
    },
  },
  { _id: false }
);

const boundingBoxSchema = new mongoose.Schema(
  {
    xMin: {
      type: Number,
      required: [true, 'xMin coordinate is required'],
    },
    yMin: {
      type: Number,
      required: [true, 'yMin coordinate is required'],
    },
    xMax: {
      type: Number,
      required: [true, 'xMax coordinate is required'],
    },
    yMax: {
      type: Number,
      required: [true, 'yMax coordinate is required'],
    },
  },
  { _id: false }
);

const damageSchema = new mongoose.Schema(
  {
    part: {
      type: String,
      required: [true, 'Damaged part is required'],
      trim: true,
    },
    damageType: {
      type: String,
      required: [true, 'Damage type is required'],
      trim: true,
    },
    severity: {
      type: String,
      required: [true, 'Severity is required'],
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid severity level',
      },
    },
    boundingBox: {
      type: boundingBoxSchema,
      required: [true, 'Bounding box coordinates are required'],
    },
  },
  { _id: false }
);

const inspectionSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: [true, 'Booking ID is required'],
      trim: true,
    },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Vehicle ID is required'],
    },
    type: {
      type: String,
      required: [true, 'Inspection type is required'],
      enum: {
        values: ['pickup', 'dropoff'],
        message: '{VALUE} is not a valid inspection type',
      },
    },
    status: {
      type: String,
      required: true,
      enum: ['pending', 'completed', 'failed'],
      default: 'pending',
    },
    images: {
      type: [imageSchema],
      required: [true, 'At least one image is required'],
      validate: {
        validator: function (v) {
          return Array.isArray(v) && v.length > 0;
        },
        message: 'Images array cannot be empty',
      },
    },
    damagesDetected: {
      type: [damageSchema],
      default: [],
    },
    estimatedTotalCost: {
      type: Number,
      default: 0,
    },
    requiresManualReview: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Inspection = mongoose.model('Inspection', inspectionSchema);

export default Inspection;
