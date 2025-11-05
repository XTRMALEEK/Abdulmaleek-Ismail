import React from 'react';
import { Trade, TradeStatus } from '../types';
import { calculatePnl } from '../utils/tradeCalculations';

interface TradeDetailModalProps {
  date: string;
  trades: Trade[];
  onClose: () => void;
  onSelectTrade: (trade: Trade) => void;
  currency: string;
  timeZone?: string;
}

const DetailItem: React.FC<{ label: string; value?: string | number; className?: string }> = ({ label, value, className = '' }) => {
    if (value === undefined || value === '' || value === null) return null;
    return (
        <div className={className}>
            <span className="font-semibold text-gray-500 dark:text-gray-400">{label}:</span>
            <span className="text-gray-800 dark:text-gray-200 ml-2">{value}</span>
        </div>
    );
};


const TradeDetailModal: React.FC<TradeDetailModalProps> = ({ date, trades, onClose, onSelectTrade, currency, timeZone }) => {
  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
        onClick={onClose}
    >
      <div 
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg md:max-w-2xl lg:max-w-4xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                Trades for {new Date(date + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric', timeZone })}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 text-2xl font-bold">&times;</button>
        </div>
        <div className="overflow-y-auto p-4">
          {trades.length > 0 ? (
            <div className="space-y-4">
              {trades.map(trade => {
                const pnl = calculatePnl(trade);
                const isWin = pnl > 0;
                return (
                  <button
                    key={trade.id}
                    onClick={() => onSelectTrade(trade)}
                    className="w-full text-left p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-accent-500 transition-all duration-200"
                  >
                    <div className="flex justify-between items-start gap-4 mb-3">
                        <div>
                            <span className={`font-bold text-lg ${trade.direction === 'Long' ? 'text-green-500' : 'text-red-500'}`}>
                                {trade.direction} {trade.ticker}
                            </span>
                             <p className="text-sm text-gray-500 dark:text-gray-400">{trade.assetType} | {trade.strategy}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{new Date(trade.entryDate).toLocaleTimeString([], { timeZone, hour: '2-digit', minute:'2-digit' })}</p>
                        </div>
                        <div className={`text-lg font-bold text-right ${isWin ? 'text-green-500' : 'text-red-500'}`}>
                           {trade.status === TradeStatus.Closed ? pnl.toLocaleString('en-US', { style: 'currency', currency: currency }) : trade.status}
                        </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-3 text-sm">
                        <DetailItem label="Entry" value={`${trade.quantity} @ ${trade.entryPrice.toFixed(2)}`} />
                        <DetailItem label="Exit" value={trade.exitPrice?.toFixed(2)} />
                        <DetailItem label="Commission" value={trade.commission.toLocaleString('en-US', { style: 'currency', currency: currency })} />
                        <DetailItem label="Stop-Loss" value={trade.stopLoss} />
                        <DetailItem label="Take Profit" value={trade.takeProfit} />
                        <DetailItem label="R:R" value={trade.rewardToRiskRatio} />
                        <DetailItem label="Setup" value={trade.tradeSetup} />
                    </div>

                    {trade.notes && <p className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-sm italic text-gray-600 dark:text-gray-400">"{trade.notes}"</p>}
                    
                    {trade.screenshot && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <p className="font-semibold mb-1 text-sm text-gray-800 dark:text-gray-200">Screenshot:</p>
                            <img src={trade.screenshot} alt={`Screenshot for ${trade.ticker} trade`} className="rounded-md border border-gray-300 dark:border-gray-600 max-w-xs h-auto" />
                        </div>
                    )}
                  </button>
                )
              })}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">No trades found for this day.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default TradeDetailModal;