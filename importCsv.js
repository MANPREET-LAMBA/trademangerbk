const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Trade = require('./models/Trade'); 
require('dotenv').config();

const ASSET_NAME = "XAUUSD";
const STRATEGY_NAME = "Trend Algo 2H";

async function runFullImport() {
    try {
        console.log("⏳ Connecting to Database...");
        await mongoose.connect(process.env.MONGO_URI );
        console.log("✅ Connected.");

        const tradesMap = {}; 
        let rowCount = 0;

        // mapHeaders helps clean up any invisible spaces in your CSV columns
        const stream = fs.createReadStream('21_&_25_EMA_Crossover_Strategy_TVC_GOLD_2026-02-21.csv')
            .pipe(csv({
                mapHeaders: ({ header }) => header.trim() 
            }));

        stream.on('data', (row) => {
            rowCount++;
            
            // Log the first row's keys just once to make sure we are reading correctly
            if (rowCount === 1) {
                console.log("Headers found in CSV:", Object.keys(row));
            }

            const id = row['Trade #'];
            if (!id) return; 

            const typeStr = row['Type'] ? row['Type'].toLowerCase() : "";
            
            if (!tradesMap[id]) {
                tradesMap[id] = { 
                    asset: ASSET_NAME, 
                    strategyName: STRATEGY_NAME,
                    status: 'closed'
                };
            }

            // Capture Entry Data (Handles "Entry long" or "Entry short")
            if (typeStr.includes('entry')) {
                tradesMap[id].entryPrice = parseFloat(row['Price INR']);
                tradesMap[id].entryTime = new Date(row['Date and time']);
                tradesMap[id].type = typeStr.includes('long') ? 'buy' : 'sell';
            } 
            // Capture Exit Data (Handles "Exit long" or "Exit short")
            else if (typeStr.includes('exit')) {
                tradesMap[id].exitPrice = parseFloat(row['Price INR']);
                tradesMap[id].exitTime = new Date(row['Date and time']);
                tradesMap[id].profitPoints = parseFloat(row['Net P&L INR']);
            }
        });

        stream.on('end', async () => {
            console.log(`✅ Finished reading ${rowCount} rows.`);
            
            // This is where your previous script failed - filtering pairs
            const finalTrades = Object.values(tradesMap).filter(t => t.entryPrice !== undefined && t.exitPrice !== undefined);
            
            console.log(`📊 Valid Entry/Exit Pairs Found: ${finalTrades.length}`);

            if (finalTrades.length > 0) {
                try {
                    console.log(`🚀 Sending ${finalTrades.length} trades to MongoDB...`);
                    // ordered: false allows it to keep going even if one row has an error
                    const result = await Trade.insertMany(finalTrades, { ordered: false });
                    console.log(`✨ SUCCESS! ${result.length} trades saved.`);
                } catch (err) {
                    console.error("❌ Database Error:", err.message);
                }
            } else {
                console.log("⚠️ ERROR: No completed pairs. Check if 'Price INR' or 'Trade #' names match your CSV exactly.");
            }

            mongoose.connection.close();
            process.exit(0);
        });

    } catch (err) {
        console.error("❌ Setup Error:", err);
        process.exit(1);
    }
}

runFullImport();