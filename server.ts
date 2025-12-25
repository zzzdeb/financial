import express from 'express';
import yahooFinance from 'yahoo-finance2';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

// Serve static files from public directory
app.use(express.static(path.join(__dirname, 'public')));

// API Endpoint for MSCI World Index data
// Using URTH (iShares MSCI World ETF) as a proxy
app.get('/api/data', async (req, res) => {
    try {
        const range = (req.query.range as string) || '1mo';

        // Map frontend ranges to yahoo-finance2 interval/range
        // Frontend might send: 1d, 7d, 1m, 3m, 1y, 5y, 10y
        // Yahoo ranges: 1d, 5d, 1mo, 3mo, 6mo, 1y, 2y, 5y, 10y, ytd, max

        let queryInterval: '1m' | '2m' | '5m' | '15m' | '30m' | '60m' | '90m' | '1h' | '1d' | '5d' | '1wk' | '1mo' | '3mo' = '1d';

        const now = new Date();
        let period1 = new Date();

        switch (range) {
            case '1d':
                period1.setDate(now.getDate() - 1); // 1 day ago
                queryInterval = '5m';
                break;
            case '7d':
                period1.setDate(now.getDate() - 7); // 7 days ago
                queryInterval = '15m';
                break;
            case '1m':
                period1.setMonth(now.getMonth() - 1); // 1 month ago
                queryInterval = '1d';
                break;
            case '3m':
                period1.setMonth(now.getMonth() - 3); // 3 months ago
                queryInterval = '1d';
                break;
            case '1y':
                period1.setFullYear(now.getFullYear() - 1); // 1 year ago
                queryInterval = '1d';
                break;
            case '5y':
                period1.setFullYear(now.getFullYear() - 5); // 5 years ago
                queryInterval = '1wk';
                break;
            case '10y':
                period1.setFullYear(now.getFullYear() - 10); // 10 years ago
                queryInterval = '1mo';
                break;
            default:
                period1.setMonth(now.getMonth() - 1);
                queryInterval = '1d';
        }

        const symbol = 'URTH'; // Proxy for MSCI World
        // Ensure period1 is valid
        const queryOptions = { period1: period1.toISOString().split('T')[0], interval: queryInterval };

        console.log(`Fetching data for ${symbol} with options:`, queryOptions);

        const result = await yahooFinance.chart(symbol, queryOptions);

        if (!result || !result.quotes) {
            res.status(500).json({ error: 'No data received' });
            return;
        }

        const data = result.quotes.map((q: any) => ({
            date: q.date,
            close: q.close
        })).filter((item: any) => item.close !== null && item.close !== undefined);

        res.json({
            symbol: result.meta.symbol,
            currency: result.meta.currency,
            data: data
        });

    } catch (error) {
        console.error('Error fetching data:', error);
        if (error instanceof Error) {
            console.error('Error message:', error.message);
            console.error('Error stack:', error.stack);
        }
        res.status(500).json({ error: 'Failed to fetch data', details: error instanceof Error ? error.message : String(error) });
    }
});

import { onRequest } from 'firebase-functions/v2/https';

// ... existing imports ...

// Export the API for Firebase Functions
export const api = onRequest(app);

// Only listen when running locally (not in Firebase)
if (process.env.FUNCTIONS_FRAMEWORK !== 'true' && !process.env.FIREBASE_CONFIG) {
    app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}`);
    });
}
