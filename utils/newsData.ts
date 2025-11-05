import { EconomicEvent, NewsImpact } from '../types';

// Event templates
const eventTemplates = [
    { event: 'CPI m/m', impact: 'High', currencies: ['USD', 'EUR', 'GBP', 'CAD'] },
    { event: 'Unemployment Rate', impact: 'High', currencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'] },
    { event: 'Retail Sales m/m', impact: 'High', currencies: ['USD', 'GBP', 'AUD'] },
    { event: 'Non-Farm Employment Change', impact: 'High', currencies: ['USD'] },
    { event: 'FOMC Statement', impact: 'High', currencies: ['USD'] },
    { event: 'ECB Press Conference', impact: 'High', currencies: ['EUR'] },
    { event: 'BoE Monetary Policy Report', impact: 'High', currencies: ['GBP'] },
    { event: 'Trade Balance', impact: 'Medium', currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CNY', 'AUD'] },
    { event: 'PMI Manufacturing', impact: 'Medium', currencies: ['USD', 'EUR', 'GBP', 'JPY', 'CNY'] },
    { event: 'PMI Services', impact: 'Medium', currencies: ['USD', 'EUR', 'GBP'] },
    { event: 'Building Permits', impact: 'Medium', currencies: ['USD', 'CAD'] },
    { event: 'Consumer Confidence', impact: 'Medium', currencies: ['USD', 'EUR'] },
    { event: 'Producer Price Index m/m', impact: 'Medium', currencies: ['USD', 'EUR', 'GBP'] },
    { event: 'Industrial Production m/m', impact: 'Low', currencies: ['USD', 'EUR', 'JPY', 'CNY'] },
    { event: 'Current Account', impact: 'Low', currencies: ['JPY', 'EUR', 'GBP'] },
    { event: 'Business Climate', impact: 'Low', currencies: ['EUR'] },
    { event: 'RBA Gov Lowe Speaks', impact: 'Low', currencies: ['AUD'] },
    { event: 'BoC Gov Macklem Speaks', impact: 'Medium', currencies: ['CAD'] },
];

const getRandomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

const generateRandomValue = (isPercent: boolean): string => {
    const value = (Math.random() * 5 - 1).toFixed(1); // Random value between -1.0 and 4.0
    return isPercent ? `${value}%` : `${value}K`;
};

const generateEconomicEvents = (days: number): EconomicEvent[] => {
    const events: EconomicEvent[] = [];
    let eventId = 1;

    for (let i = 0; i < days; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const dayOfWeek = date.getDay();

        // Skip weekends
        if (dayOfWeek === 0 || dayOfWeek === 6) {
            continue;
        }
        
        // Add a random number of events for the day
        const numEvents = Math.floor(Math.random() * 5) + 2; // 2 to 6 events per day
        const usedTemplates = new Set();

        for (let j = 0; j < numEvents; j++) {
            let template;
            do {
                template = getRandomElement(eventTemplates);
            } while (usedTemplates.has(template.event)); // Ensure unique events per day
            usedTemplates.add(template.event);

            const hour = Math.floor(Math.random() * 12) + 7; // 7 AM to 6 PM
            const minute = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
            
            const timestamp = new Date(date);
            timestamp.setHours(hour, minute, 0, 0);

            const isPercent = template.event.includes('Rate') || template.event.includes('m/m');

            events.push({
                id: (eventId++).toString(),
                timestamp: timestamp.toISOString(),
                currency: getRandomElement(template.currencies),
                impact: template.impact as NewsImpact,
                event: template.event,
                actual: Math.random() > 0.3 ? generateRandomValue(isPercent) : undefined,
                forecast: generateRandomValue(isPercent),
                previous: generateRandomValue(isPercent),
            });
        }
    }

    return events.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
};


export const MOCK_ECONOMIC_EVENTS: EconomicEvent[] = generateEconomicEvents(30); // Generate 1 month of data