const express = require('express');
const routerx = express.Router();
const Note = require('../models/Note');

// GET a note based on filters
routerx.get('/', async (req, res) => {
  const { asset, strategy } = req.query;

  try {
    // Attempt to find specific note
    const data = await Note.findOne({ 
      asset: asset.toUpperCase(), 
      strategyName: strategy 
    });

    if (data) {
      return res.json(data);
    } 

    // Return empty if nothing found
    res.json({ note: "No analysis recorded for this specific selection yet." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST/UPDATE a note (Use this to add notes to your DB)
routerx.post('/new', async (req, res) => {
  const { asset, strategyName, note } = req.body;

  try {
    // We use .create() which respects the Unique Index in the Schema
    const newNote = await Note.create({
      asset: asset.toUpperCase(),
      strategyName,
      note,
      lastUpdated: Date.now()
    });

    res.status(201).json({ 
      message: "Note created successfully", 
      data: newNote 
    });

  } catch (err) {
    // Catch the 'Duplicate Key' error (Error code 11000)
    if (err.code === 11000) {
      return res.status(409).json({ 
        error: `A note already exists for ${asset} with strategy ${strategyName}. Use the Update route instead.` 
      });
    }
    
    res.status(500).json({ error: err.message });
  }
});

module.exports = routerx;