import mongoose from 'mongoose';

// In-memory databases for mock layer
const vehiclesDb = new Map();
const inspectionsDb = new Map();

export const setupMockMongoose = () => {
  console.log('Initializing Mock MongoDB Connection...');

  // Stub connection method
  mongoose.connect = async () => {
    return {
      connection: {
        host: 'mock-inmemory-db',
      },
    };
  };

  // Stub Vehicle.findById
  const originalFindById = mongoose.Model.findById;
  mongoose.Model.findById = async function (id) {
    const idStr = id ? id.toString() : '';
    if (this.modelName === 'Vehicle') {
      const data = vehiclesDb.get(idStr);
      if (data) {
        // Return a mock document that has standard Mongoose behavior
        return new this(data);
      }
      return null;
    }
    // Fallback to original if needed
    return null;
  };

  // Stub model save() method
  mongoose.Model.prototype.save = async function () {
    const modelName = this.constructor.modelName;
    if (!this._id) {
      this._id = new mongoose.Types.ObjectId();
    }
    
    // Convert to plain object to store
    const docObject = this.toObject();
    docObject._id = this._id;

    if (modelName === 'Vehicle') {
      vehiclesDb.set(this._id.toString(), docObject);
    } else if (modelName === 'Inspection') {
      inspectionsDb.set(this._id.toString(), docObject);
    }

    console.log(`[Mock DB] Successfully saved ${modelName} (ID: ${this._id})`);
    return this;
  };
};
