import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    plateNumber: {
      type: String,
      required: [true, 'Plate number is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    model: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
    },
    status: {
      type: String,
      required: [true, 'Vehicle status is required'],
      enum: {
        values: ['available', 'rented', 'maintenance'],
        message: '{VALUE} is not a valid vehicle status',
      },
      default: 'available',
    },
  },
  {
    timestamps: true,
  }
);

const Vehicle = mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;
