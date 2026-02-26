const express = require('express');
const router = express();
const { handleWebhook, getAllTrades } = require('../controllers/tradeController');

// 1. Import the controller
const tradeController = require('../controllers/tradeController');

// 2. Log this to your console to debug (Temporary)
console.log("Controller methods:", tradeController);

router.post('/webhook', handleWebhook);
router.get('/trades', getAllTrades);

module.exports = router;