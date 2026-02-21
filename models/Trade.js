const mongoose = require('mongoose');

const tradeSchema = new mongoose.Schema({
  asset: { type: String, required: true },
  strategyName: { type: String, required: true },
  type: { type: String, enum: ['buy', 'sell'], required: true },
  entryPrice: { type: Number, required: true },
  exitPrice: { type: Number, default: null },
  status: { type: String, default: 'open' }, // 'open' or 'closed'
  profitPoints: { type: Number, default: 0 },
  entryTime: { type: Date, default: Date.now },
  exitTime: { type: Date, default: null }
});

module.exports = mongoose.model('Trade', tradeSchema);