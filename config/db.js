import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/car_rental_damage';

    if (process.env.MOCK_MONGO === 'true') {
      const { setupMockMongoose } = await import('./mockMongoose.js');
      setupMockMongoose();
      const conn = await mongoose.connect();
      console.log(`MongoDB Connected: ${conn.connection.host}`);
      return;
    }

    if (process.env.NODE_ENV !== 'production' && (mongoUri.includes('localhost') || mongoUri.includes('127.0.0.1'))) {
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        const mongoServer = await MongoMemoryServer.create();
        mongoUri = mongoServer.getUri();
        console.log(`Starting in-memory MongoDB Server for development: ${mongoUri}`);
      } catch (err) {
        console.warn('Could not start mongodb-memory-server, attempting standard connection:', err.message);
      }
    }

    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    console.log('Falling back to In-Memory Mongoose Mock Layer...');
    try {
      const { setupMockMongoose } = await import('./mockMongoose.js');
      setupMockMongoose();
      const conn = await mongoose.connect();
      console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (mockError) {
      console.error(`Fatal connection error: ${mockError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
