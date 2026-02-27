const Trade = require('../models/Trade');
const StrategyName = require("../models/StrategyName")

// Logic for Entry and Exit Webhooks
const handleWebhook = async (req, res) => {
  // 1. Extract exactly what your trading platform sends
  const { asset, type, entryPrice, exitPrice, strategyName } = req.body;
  
  console.log("Received Webhook:", asset, type, entryPrice, exitPrice, strategyName);

  try {
    // Safety check: ensure 'type' exists before calling toLowerCase
    const signalType = (type || "").toLowerCase();

    // 2. LOGIC FOR EXIT (Closing a trade)
    if (signalType.includes('exit')) {
      // Note: We use exitPrice from the body here
      const updatedTrade = await processExitLogic(asset, strategyName, exitPrice || entryPrice);
      
      if (updatedTrade) {
        return res.status(200).json({ message: "Trade Closed Successfully", data: updatedTrade });
      }
      return res.status(404).json({ message: "No open trade found for this asset/strategy" });
    }

    // 3. LOGIC FOR ENTRY (Opening a new trade)
    const newTrade = await Trade.create({
      asset,
      strategyName,
      type: signalType, // 'buy' or 'sell'
      entryPrice: entryPrice,
      status: 'open',
      entryTime: Date.now()
    });

    res.status(201).json({ message: "Entry Recorded", data: newTrade });

  } catch (err) {
    console.error("Webhook Error:", err.message);
    res.status(500).json({ error: err.message });
  }
};

// Internal function to find the last open trade and update it
const processExitLogic = async (asset, strategyName, exitPrice) => {
  // Find the most recent open trade for this specific asset and strategy
  const openTrade = await Trade.findOne({ asset, strategyName, status: 'open' })
    .sort({ entryTime: -1 });

  if (!openTrade) return null;

  // Calculate PnL based on Direction
  let pnl = openTrade.type === 'buy' 
    ? exitPrice - openTrade.entryPrice 
    : openTrade.entryPrice - exitPrice;

  openTrade.exitPrice = exitPrice;
  openTrade.exitTime = Date.now();
  openTrade.status = 'closed';
  openTrade.profitPoints = pnl;

  return await openTrade.save();
};
// Logic for Frontend Data
const getAllTrades = async (req, res) => {
    const { page = 1, limit = 50, asset, strategy, status } = req.query;
    console.log(asset,strategy, status);
    
  
  // Build a query object based on filters
  let query = {};
  if (asset !== 'All') query.asset = asset;
  if (strategy !== 'All') query.strategyName = strategy;
  if (status !== 'All') query.status = status;

  const trades = await Trade.find(query)
    .sort({ timestamp: -1 }) // Get newest first

  const count = await Trade.countDocuments(query);

  
  

  res.json({
    trades,
    totalPages: Math.ceil(count / limit),
    currentPage: page
  })
}

const getstrategy = async (req, res) => {
  try {
    // Sorting A-Z makes the UI dropdown look professional
    const strategies = await StrategyName.find().sort({ name: 1 });
    res.status(200).json(strategies);
  } catch (err) {
    res.status(500).json({ message: "Error fetching strategy names", error: err });
  }
}

const poststrategy = async (req, res) => {
  const { name, asset } = req.body;

  // Validate input
  if (!name || !asset) {
    return res.status(400).json({ 
      message: "Strategy name and asset are required" 
    });
  }

  try {
    const cleanName = name.trim();
    const cleanAsset = asset.trim().toUpperCase();

    // Check if same strategy + asset already exists
    const existingStrategy = await StrategyName.findOne({
      name: cleanName,
      asset: cleanAsset
    });

    if (existingStrategy) {
      return res.status(200).json({
        message: "Strategy already exists",
        data: existingStrategy
      });
    }

    // Create new entry
    const newStrategy = await StrategyName.create({
      name: cleanName,
      asset: cleanAsset
    });

    res.status(201).json(newStrategy);

  } catch (err) {
    res.status(500).json({
      message: "Error creating strategy entry",
      error: err.message
    });
  }
};


const getStrategyNamesFromTrades = async (req, res) => {
  try {
    const strategies = await Trade.distinct("strategyName");

    res.status(200).json(strategies);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching strategy names",
      error: err.message
    });
  }
};


const getAllAssets = async (req, res) => {
  try {
    const { strategy } = req.query;
    console.log(strategy);
    
    
    // Create a filter object
    let filter = {};
    if (strategy && strategy !== "All") {
      filter.strategyName = strategy; // Match the field name in your Trade schema
    }

    // Find distinct assets based on the filter
    const assets = await Trade.distinct("asset", filter);
    console.log(assets);
    

    assets.sort();
    res.status(200).json(assets);
  } catch (err) {
    res.status(500).json({
      message: "Error fetching asset names",
      error: err.message
    });
  }
};

// CORRECT EXPORT
module.exports = {
  handleWebhook,
  getAllTrades,
  poststrategy,
  getstrategy,
  getStrategyNamesFromTrades,
  getAllAssets
};