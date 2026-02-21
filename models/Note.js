const mongoose = require('mongoose');

const NoteSchema = new mongoose.Schema({
  asset: { 
    type: String, 
    required: true,
    uppercase: true // Ensures NIFTY and nifty are treated the same
  },
  strategyName: { 
    type: String, 
    required: true 
  },
  note: { 
    type: String, 
    required: true 
  },
  lastUpdated: { 
    type: Date, 
    default: Date.now 
  }
});

// Create a compound index so you can't have two notes for the same asset/strategy pair
NoteSchema.index({ asset: 1, strategyName: 1 }, { unique: true });

module.exports = mongoose.model('Note', NoteSchema);