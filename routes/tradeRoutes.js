const express = require('express');
const router = express.Router();
const { handleWebhook, getAllTrades } = require('../controllers/tradeController');

router.post('/webhook', handleWebhook);
router.get('/trades', getAllTrades);

module.exports = router;