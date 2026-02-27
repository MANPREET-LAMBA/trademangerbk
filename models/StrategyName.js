const mongoose = require('mongoose');

const strategyNameSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true,   // ✅ This alone is enough
    trim: true,

  }
}, { 
  timestamps: true
});

const StrategyName = mongoose.model('StrategyName', strategyNameSchema);

module.exports = StrategyName;
