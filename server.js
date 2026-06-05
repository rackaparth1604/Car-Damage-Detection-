import express from 'express';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import inspectionRoutes from './routes/inspectionRoutes.js';
import Vehicle from './models/Vehicle.js';
import PartsCatalog from './models/PartsCatalog.js';
import { initSocket } from './config/socket.js';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

// Load environment variables
dotenv.config();

// Connect to Database
connectDB();

const app = express();

// Body Parser Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Cookie Parser Middleware
app.use(cookieParser());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/inspections', inspectionRoutes);
app.use('/api/analytics', analyticsRoutes);

// Helper route to register/seed a vehicle for manual testing
app.post('/api/vehicles', async (req, res) => {
  try {
    const { plateNumber, model, status } = req.body;
    const vehicle = new Vehicle({ plateNumber, model, status });
    await vehicle.save();
    return res.status(201).json({
      success: true,
      vehicle,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: 'Failed to create vehicle',
      error: error.message,
    });
  }
});

// Helper route to seed PartsCatalog
app.post('/api/parts', async (req, res) => {
  try {
    const { parts } = req.body;
    if (!parts || !Array.isArray(parts)) {
      return res.status(400).json({ success: false, message: 'Invalid parts array' });
    }
    
    // Insert all parts into catalog
    const inserted = await PartsCatalog.insertMany(parts, { ordered: false });
    return res.status(201).json({
      success: true,
      insertedCount: inserted.length,
      parts: inserted,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to insert parts',
      error: error.message,
    });
  }
});

// 404 handler for unmatched routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `Not Found - ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

initSocket(server);

export default app;
