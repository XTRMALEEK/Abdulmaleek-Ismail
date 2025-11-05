import React, { useState, useLayoutEffect, useRef } from 'react';

interface MobileStatisticsProps {
    performanceMetrics: {
        equity: number;
        balance: number;
        winRate: number;
        averageProfit: number;
        averageLoss: number;
        totalTrades: number;
        totalLots: number;
        sharpeRatio: number;
        averageRRR: number;
        tradeExpectancy: number;
        profitFactor: number;
        totalPnl: number;
    };
}

const StatBox: React.FC<{
    label: string;
    value: string | number;
    info?: React.ReactNode;
    valueColor?: string;
    large?: boolean;
    isBlurrable?: boolean;
    isBlurred?: boolean;
    onToggleBlur?: () => void;
}> = ({ label, value, info, valueColor, large = false, isBlurrable, isBlurred, onToggleBlur }) => {
    const valueRef = useRef<HTMLParagraphElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const container = containerRef.current;
        const valueEl = valueRef.current;
        if (!container || !valueEl) return;

        const observer = new ResizeObserver(() => {
            // Reset to max font size to check for overflow
            const maxFontSize = large ? 30 : 24; // Corresponds to text-3xl and text-2xl
            valueEl.style.fontSize = `${maxFontSize}px`;

            // If it overflows, calculate a new, smaller font size
            if (valueEl.scrollWidth > container.clientWidth) {
                const newSize = Math.max(
                    12, // min font size
                    (container.clientWidth / valueEl.scrollWidth) * maxFontSize * 0.95 // 0.95 for a little padding
                );
                valueEl.style.fontSize = `${newSize}px`;
            }
        });
        
        observer.observe(container);

        // Disconnect observer on cleanup
        return () => observer.disconnect();
    }, [value, large]);


    return (
        <div ref={containerRef} className={`bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg text-center flex flex-col relative ${large ? 'h-24 justify-between' : 'h-20 justify-center'}`}>
            <h5 className={`text-xs ${large ? 'sm:text-sm' : 'sm:text-xs'} text-gray-500 dark:text-gray-400`}>
                {label} {info}
            </h5>
            <div className="flex-grow flex items-center justify-center overflow-hidden">
                <p
                    ref={valueRef}
                    style={{ lineHeight: 1.2 }}
                    className={`font-semibold transition-all whitespace-nowrap ${valueColor || 'text-gray-900 dark:text-gray-100'} ${isBlurred ? 'blur-md' : ''}`}
                >
                    {value}
                </p>
            </div>
            {isBlurrable && onToggleBlur && (
                <button onClick={onToggleBlur} className="absolute top-1.5 right-1.5 p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" aria-label={`Toggle visibility for ${label}`}>
                    {isBlurred ? (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a9.97 9.97 0 01-1.563 3.029m0 0l-2.11 2.11" /></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.522 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                    )}
                </button>
            )}
        </div>
    );
};

const InfoIcon: React.FC = () => (
    <span className="inline-block bg-gray-500 dark:bg-gray-600 text-gray-100 dark:text-gray-300 text-[8px] font-bold rounded-full h-3 w-3 leading-3 ml-1 align-middle" title="More information">i</span>
);

const MobileStatistics: React.FC<MobileStatisticsProps> = ({ performanceMetrics }) => {
    const [isEquityBlurred, setIsEquityBlurred] = useState(false);
    const [isBalanceBlurred, setIsBalanceBlurred] = useState(false);
    
    const formatCurrency = (val: number) => val.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
    const totalPnl = performanceMetrics.totalPnl || (performanceMetrics.equity - performanceMetrics.balance);

    return (
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">Statistics</h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-6 gap-3">
                {/* Large Stats spanning more columns on larger screens */}
                <div className="col-span-2 sm:col-span-2 xl:col-span-3">
                    <StatBox 
                        large 
                        label="Equity" 
                        value={formatCurrency(performanceMetrics.equity)} 
                        isBlurrable
                        isBlurred={isEquityBlurred}
                        onToggleBlur={() => setIsEquityBlurred(prev => !prev)}
                    />
                </div>
                <div className="col-span-2 sm:col-span-2 xl:col-span-3">
                    <StatBox 
                        large 
                        label="Balance" 
                        value={formatCurrency(performanceMetrics.balance)} 
                        isBlurrable
                        isBlurred={isBalanceBlurred}
                        onToggleBlur={() => setIsBalanceBlurred(prev => !prev)}
                    />
                </div>
                
                {/* Regular Stats */}
                <div className="col-span-1">
                    <StatBox label="Win rate" value={`${performanceMetrics.winRate.toFixed(2)}%`} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Average profit" value={formatCurrency(performanceMetrics.averageProfit)} valueColor="text-green-500" />
                </div>
                <div className="col-span-1">
                    <StatBox label="Average loss" value={formatCurrency(performanceMetrics.averageLoss)} valueColor="text-red-500" />
                </div>
                 <div className="col-span-1">
                     <StatBox label="Net P/L" value={formatCurrency(totalPnl)} valueColor={totalPnl >= 0 ? 'text-green-500' : 'text-red-500'} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Number of trades" value={performanceMetrics.totalTrades} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Lots" value={performanceMetrics.totalLots.toFixed(2)} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Sharpe Ratio" value={performanceMetrics.sharpeRatio.toFixed(2)} info={<InfoIcon />} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Average RRR" value={performanceMetrics.averageRRR.toFixed(2)} info={<InfoIcon />} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Expectancy" value={formatCurrency(performanceMetrics.tradeExpectancy)} info={<InfoIcon />} />
                </div>
                <div className="col-span-1">
                    <StatBox label="Profit factor" value={isFinite(performanceMetrics.profitFactor) ? performanceMetrics.profitFactor.toFixed(2) : '∞'} info={<InfoIcon />} />
                </div>
            </div>
        </div>
    );
};

export default MobileStatistics;