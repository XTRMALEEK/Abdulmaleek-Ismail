import React from 'react';
import { Trade, TradeDirection } from '../types';
import { calculatePnl } from '../utils/tradeCalculations';

interface CertificateProps {
    trade: Trade;
}

const Certificate: React.FC<CertificateProps> = ({ trade }) => {
    const pnl = calculatePnl(trade);
    const isWin = pnl >= 0;

    const directionColor = trade.direction === TradeDirection.Long ? '#16a34a' : '#dc2626'; // green-600, red-600
    const pnlColor = isWin ? '#16a34a' : '#dc2626';
    const pnlPrefix = isWin ? '+' : '';
    
    // Function to format numbers to have a consistent number of decimal places for alignment
    const formatPrice = (price: number | undefined | null) => {
        if (price === undefined || price === null) return 'N/A';
        // Adjust decimals based on price magnitude for better readability
        if (price > 1000) return price.toFixed(2);
        if (price < 10) return price.toFixed(4);
        return price.toFixed(3);
    };

    return (
        <svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
            <style>
                {`
                    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700;800&display=swap');
                    .sans-serif { font-family: 'Inter', sans-serif; }
                `}
            </style>

            {/* Background */}
            <rect width="1200" height="630" fill="#17181a" />
            <defs>
                <radialGradient id="bg-glow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
                    <stop offset="0%" stopColor="#2d3748" stopOpacity="0.5" />
                    <stop offset="100%" stopColor="#17181a" stopOpacity="0" />
                </radialGradient>
                <pattern id="grid-pattern" width="60" height="60" patternUnits="userSpaceOnUse">
                    <path d="M 60 0 L 0 0 0 60" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
                </pattern>
            </defs>
            <rect width="1200" height="630" fill="url(#bg-glow)" />
            <rect width="1200" height="630" fill="url(#grid-pattern)" opacity="0.5" />


            {/* Header */}
            <text x="50" y="70" className="sans-serif" fontSize="32" fontWeight="bold">
                <tspan fill="var(--accent-500, #6366f1)">XTR</tspan>
                <tspan fill="#e2e8f0"> Trades</tspan>
            </text>

            {/* Trade Info */}
            <g transform="translate(50, 200)">
                <text className="sans-serif" fontSize="36" fontWeight="bold">
                    <tspan fill={directionColor}>{trade.direction}</tspan>
                    <tspan fill="#718096" dx="10">|</tspan>
                    <tspan fill="#e2e8f0" dx="10">{trade.ticker}</tspan>
                    <tspan fill="#e2e8f0" dx="5" fontSize="24" dy="-5"> Perpetual</tspan>
                </text>
            </g>

            {/* P&L */}
            <g transform="translate(50, 320)">
                <text fill={pnlColor} className="sans-serif" fontSize="100" fontWeight="800" letterSpacing="-0.025em">
                   {pnlPrefix}{pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </text>
            </g>
            
            {/* Prices */}
            <g transform="translate(50, 450)">
                <text x="0" y="0" fill="#a0aec0" className="sans-serif" fontSize="28" fontWeight="500">Entry Price</text>
                <text x="1100" y="0" fill="#f1b90c" className="sans-serif" fontSize="28" fontWeight="500" textAnchor="end">{formatPrice(trade.entryPrice)}</text>
                
                <text x="0" y="50" fill="#a0aec0" className="sans-serif" fontSize="28" fontWeight="500">Exit Price</text>
                <text x="1100" y="50" fill="#f1b90c" className="sans-serif" fontSize="28" fontWeight="500" textAnchor="end">{formatPrice(trade.exitPrice)}</text>
            </g>
        </svg>
    );
};

export default Certificate;
