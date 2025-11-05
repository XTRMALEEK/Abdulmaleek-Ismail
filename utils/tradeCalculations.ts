import { Trade, TradeStatus, AssetType, TradeDirection } from '../types';
import { getPairInfo } from './forexCalculations';

export const calculatePnl = (trade: Trade): number => {
    // If a pre-calculated PnL exists (from import), use it as the source of truth.
    if (trade.netPnl !== undefined && trade.netPnl !== null) {
        return trade.netPnl;
    }
    
    if (trade.status !== TradeStatus.Closed || typeof trade.exitPrice === 'undefined') {
        return 0;
    }
    
    // Default multiplier to 1 for stocks, etc. Use contractMultiplier if available and not a stock.
    const multiplier = (trade.assetType !== AssetType.Stock && trade.contractMultiplier) ? trade.contractMultiplier : 1;
    
    const grossPnl = (trade.direction === TradeDirection.Long
        ? (trade.exitPrice - trade.entryPrice)
        : (trade.entryPrice - trade.exitPrice))
        * trade.quantity * multiplier;
        
    const netPnl = grossPnl - trade.commission;

    return netPnl;
};

export const calculatePipsOrPoints = (trade: Trade): number | null => {
    if (trade.status !== TradeStatus.Closed || typeof trade.exitPrice === 'undefined') {
        return null;
    }

    if (trade.assetType === AssetType.Forex) {
        const { pipDecimal } = getPairInfo(trade.ticker);
        if (pipDecimal === 0) return 0;
        return Math.abs(trade.entryPrice - trade.exitPrice) / pipDecimal;
    }

    const priceDiff = Math.abs(trade.entryPrice - trade.exitPrice);
    
    if (priceDiff < 1) return parseFloat(priceDiff.toPrecision(4));
    return parseFloat(priceDiff.toFixed(2));
};

export const calculateTradeDuration = (trade: Trade): string => {
    if (!trade.exitDate) {
        return 'Open';
    }
    const entry = new Date(trade.entryDate).getTime();
    const exit = new Date(trade.exitDate).getTime();
    let diff = Math.abs(exit - entry) / 1000; // difference in seconds

    const days = Math.floor(diff / 86400);
    diff -= days * 86400;

    const hours = Math.floor(diff / 3600) % 24;
    diff -= hours * 3600;

    const minutes = Math.floor(diff / 60) % 60;
    diff -= minutes * 60;
    
    const seconds = Math.floor(diff % 60);

    let durationString = '';
    if (days > 0) durationString += `${days}d `;
    if (hours > 0) durationString += `${hours}h `;
    if (minutes > 0) durationString += `${minutes}m `;
    if (days === 0 && hours === 0 && minutes < 1) durationString += `${seconds}s`;
    
    return durationString.trim() || '0s';
};

export const calculatePerformanceMetrics = (trades: Trade[], accountSize: number) => {
    const closedTrades = trades.filter(t => t.status === TradeStatus.Closed && (t.exitPrice !== undefined || t.netPnl !== undefined));
    
    const wins = closedTrades.filter(t => calculatePnl(t) > 0);
    const losses = closedTrades.filter(t => calculatePnl(t) < 0);
    const totalClosedTrades = wins.length + losses.length;

    const grossProfit = wins.reduce((sum, trade) => sum + calculatePnl(trade), 0);
    const grossLoss = losses.reduce((sum, trade) => sum + Math.abs(calculatePnl(trade)), 0);

    const sortedTrades = [...closedTrades].sort((a, b) => {
        const timeA = new Date(a.entryDate).getTime();
        const timeB = new Date(b.entryDate).getTime();
        if (isNaN(timeA)) return 1;
        if (isNaN(timeB)) return -1;
        return timeA - timeB;
    });

    let cumulativePnl = 0;
    let peakEquity = accountSize;
    let maxDrawdown = 0;

    const equityCurve = sortedTrades.map((trade, index) => {
        const pnl = calculatePnl(trade);
        cumulativePnl += pnl;
        const currentEquity = accountSize + cumulativePnl;

        if (currentEquity > peakEquity) {
            peakEquity = currentEquity;
        }
        
        const drawdown = peakEquity > 0 ? ((peakEquity - currentEquity) / peakEquity) * 100 : 0;
        if (drawdown > maxDrawdown) {
            maxDrawdown = drawdown;
        }

        return {
            name: `Trade ${index + 1}`,
            date: new Date(trade.entryDate).toLocaleDateString(),
            pnl,
            cumulativePnl,
        };
    });

    const totalPnl = grossProfit - grossLoss;
    const winRate = totalClosedTrades > 0 ? (wins.length / totalClosedTrades) * 100 : 0;
    const lossRate = totalClosedTrades > 0 ? (losses.length / totalClosedTrades) * 100 : 0;
    
    const averageWin = wins.length > 0 ? grossProfit / wins.length : 0;
    const averageLoss = losses.length > 0 ? grossLoss / losses.length : 0;
    
    const profitFactor = grossLoss > 0 ? grossProfit / grossLoss : Infinity;
    const tradeExpectancy = (winRate / 100 * averageWin) - (lossRate / 100 * averageLoss);
    const avgWinLossRatio = averageLoss > 0 ? averageWin / averageLoss : 0;
    
    const rMultipleTrades = closedTrades.filter(t => t.rMultiple !== undefined);
    const totalRMultiple = rMultipleTrades.reduce((sum, trade) => sum + trade.rMultiple!, 0);
    const averageRMultiple = rMultipleTrades.length > 0 ? totalRMultiple / rMultipleTrades.length : 0;

    const accountGrowth = accountSize > 0 ? (totalPnl / accountSize) * 100 : 0;

    // A weighted score for the radar chart widget
    const xtrScore = Math.round(
        ( (winRate / 100) * 0.4 + 
          (Math.min(isFinite(avgWinLossRatio) ? avgWinLossRatio : 0, 5) / 5) * 0.3 + 
          (Math.min(isFinite(profitFactor) ? profitFactor : 0, 5) / 5) * 0.3 
        ) * 100
    );

    const totalLots = closedTrades.reduce((sum, trade) => sum + (trade.quantity || 0), 0);
    
    const pnlValues = closedTrades.map(t => calculatePnl(t));
    const averageReturn = totalPnl / (totalClosedTrades > 0 ? totalClosedTrades : 1);
    const variance = pnlValues.reduce((sum, pnl) => sum + Math.pow(pnl - averageReturn, 2), 0) / (totalClosedTrades > 0 ? totalClosedTrades : 1);
    const stdDev = Math.sqrt(variance);
    // Simplified Sharpe Ratio, assuming risk-free rate is 0.
    const sharpeRatio = stdDev > 0 ? averageReturn / stdDev : 0;
    const averageRRR = averageRMultiple;


    return {
        totalTrades: trades.length,
        totalWins: wins.length,
        totalLosses: losses.length,
        winRate,
        totalPnl,
        profitFactor,
        maxDrawdown,
        accountGrowth,
        equityCurve,
        averageProfit: averageWin,
        averageLoss,
        tradeExpectancy,
        avgWinLossRatio,
        xtrScore,
        equity: accountSize + totalPnl,
        balance: accountSize,
        totalLots,
        sharpeRatio,
        averageRRR,
    };
};