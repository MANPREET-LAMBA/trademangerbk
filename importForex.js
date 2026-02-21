const fs = require('fs');
const csv = require('csv-parser');
const mongoose = require('mongoose');
const Trade = require('./models/Trade'); 
require('dotenv').config();

const ASSET_NAME = "XAUUSD";
const STRATEGY_NAME = "Trend Algo";

async function runFullImport() {
    try {
        console.log("⏳ Connecting to Database...");
        await mongoose.connect(process.env.MONGO_URI);
        console.log("✅ Connected.");

        const tradesMap = {}; 
        let rowCount = 0;

        const stream = fs.createReadStream('21_&_25_EMA_Crossover_Strategy_TVC_GOLD_2026-02-21.csv')
            .pipe(csv({
                mapHeaders: ({ header }) => header.trim() 
            }));

        stream.on('data', (row) => {
            rowCount++;
            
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

            // Capture Entry Data - UPDATED TO MATCH YOUR CSV HEADERS (USD)
            if (typeStr.includes('entry')) {
                // Using 'Price USD' based on your terminal output
                tradesMap[id].entryPrice = parseFloat(row['Price USD']); 
                tradesMap[id].entryTime = new Date(row['Date and time']);
                tradesMap[id].type = typeStr.includes('long') ? 'buy' : 'sell';
            } 
            // Capture Exit Data
            else if (typeStr.includes('exit')) {
                // Using 'Price USD' and 'Net P&L USD' based on your terminal output
                tradesMap[id].exitPrice = parseFloat(row['Price USD']);
                tradesMap[id].exitTime = new Date(row['Date and time']);
                tradesMap[id].profitPoints = parseFloat(row['Net P&L USD']);
            }
        });

        stream.on('end', async () => {
            console.log(`✅ Finished reading ${rowCount} rows.`);
            
            // Filter out any incomplete pairs
            const finalTrades = Object.values(tradesMap).filter(t => 
                t.entryPrice !== undefined && 
                t.exitPrice !== undefined && 
                !isNaN(t.entryPrice)
            );
            
            console.log(`📊 Valid Entry/Exit Pairs Found: ${finalTrades.length}`);

            if (finalTrades.length > 0) {
                try {
                    console.log(`🚀 Sending ${finalTrades.length} trades to MongoDB...`);
                    const result = await Trade.insertMany(finalTrades, { ordered: false });
                    console.log(`✨ SUCCESS! ${result.length} trades saved.`);
                } catch (err) {
                    // This catches duplicate key errors if you run the script twice
                    console.error("❌ Database Error:", err.message);
                }
            } else {
                console.log("⚠️ ERROR: No completed pairs. The script couldn't find 'Price USD' or 'Trade #' in the rows.");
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