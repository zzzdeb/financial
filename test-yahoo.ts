import yahooFinance from 'yahoo-finance2';

async function test() {
    try {
        const result = await yahooFinance.chart('URTH', { period1: '1mo', interval: '1d' });
        console.log('Success:', result.meta.symbol);
    } catch (error) {
        console.error('Error:', error);
    }
}

test();
