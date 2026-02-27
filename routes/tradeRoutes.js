const express = require('express');
const router = express();
const { handleWebhook, getAllTrades,getstrategy ,poststrategy,getStrategyNamesFromTrades,getAllAssets} = require('../controllers/tradeController');

// 1. Import the controller
const tradeController = require('../controllers/tradeController');

// 2. Log this to your console to debug (Temporary)
console.log("Controller methods:", tradeController);

router.post('/webhook', handleWebhook);
router.get('/trades', getAllTrades);
router.get("/allStrategy", getstrategy)
router.post('/strategy-names',poststrategy)

router.get("/ListStrategyx", getStrategyNamesFromTrades)
router.get("/ListtAssets", getAllAssets)

module.exports = router;

