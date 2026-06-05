import { z } from 'zod';

// Regex for MongoDB ObjectId validation
const objectIdRegex = /^[0-9a-fA-F]{24}$/;

const imageSchema = z.object({
  url: z.string({
    required_error: 'Image URL is required',
  }).url('Image URL must be a valid URL'),
  angle: z.string({
    required_error: 'Image angle is required',
  }).min(1, 'Image angle cannot be empty'),
});

const boundingBoxSchema = z.object({
  xMin: z.number({ required_error: 'xMin is required' }),
  yMin: z.number({ required_error: 'yMin is required' }),
  xMax: z.number({ required_error: 'xMax is required' }),
  yMax: z.number({ required_error: 'yMax is required' }),
});

const damageSchema = z.object({
  part: z.string({ required_error: 'Damaged part is required' }).min(1, 'Damaged part cannot be empty'),
  damageType: z.string({ required_error: 'Damage type is required' }).min(1, 'Damage type cannot be empty'),
  severity: z.enum(['low', 'medium', 'high'], {
    errorMap: () => ({ message: 'Severity must be one of: low, medium, high' }),
  }),
  boundingBox: boundingBoxSchema,
});

export const submitInspectionSchema = z.object({
  bookingId: z.string({
    required_error: 'Booking ID is required',
  }).min(1, 'Booking ID cannot be empty'),
  vehicleId: z.string({
    required_error: 'Vehicle ID is required',
  }).regex(objectIdRegex, 'Vehicle ID must be a valid MongoDB ObjectId'),
  type: z.enum(['pickup', 'dropoff'], {
    errorMap: () => ({ message: 'Inspection type must be either pickup or dropoff' }),
  }),
  images: z.array(imageSchema)
    .min(1, 'At least one image is required'),
  damagesDetected: z.array(damageSchema).optional(),
});
