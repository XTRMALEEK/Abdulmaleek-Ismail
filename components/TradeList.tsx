import React from 'react';
import { Trade, TradeStatus, AssetType } from '../types';
import { calculatePnl } from '../utils/tradeCalculations';

interface TradeListProps {
  trades: Trade[];
  onSelectTrade: (trade: Trade) => void;
  currency: string;
  isBlurred?: boolean;
  timeZone?: string;
}

const TradeList: React.FC<TradeListProps> = ({ trades, onSelectTrade, currency, isBlurred = false, timeZone }) => {
  const sortedTrades = [...trades].sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
        <thead className="bg-gray-50 dark:bg-gray-700">
          <tr>
            {['Date', 'Ticker', 'Direction', 'P/L'].map(header => (
              <th key={header} scope="col" className="px-2 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                {header}
              </th>
            ))}
            <th scope="col" className="hidden sm:table-cell px-2 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
            <th scope="col" className="hidden sm:table-cell px-2 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Strategy</th>
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
          {sortedTrades.map(trade => {
            const pnl = calculatePnl(trade);
            const isWin = pnl > 0;

            return (
              <tr 
                key={trade.id}
                className="hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer"
                onClick={() => onSelectTrade(trade)}
              >
                <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    <span className="sm:hidden">{new Date(trade.entryDate).toLocaleDateString(undefined, { timeZone })}</span>
                    <span className="hidden sm:inline">{new Date(trade.entryDate).toLocaleString(undefined, { timeZone })}</span>
                </td>
                <td className="px-2 sm:px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">{trade.ticker}</td>
                <td className={`px-2 sm:px-6 py-4 whitespace-nowrap text-sm font-medium ${trade.direction === 'Long' ? 'text-green-500' : 'text-red-500'}`}>{trade.direction}</td>
                <td className={`px-2 sm:px-6 py-4 whitespace-nowrap text-sm font-medium transition-all ${isBlurred ? 'blur-md' : ''} ${isWin ? 'text-green-500' : 'text-red-500'}`}>
                  {trade.status === TradeStatus.Closed ? pnl.toLocaleString('en-US', { style: 'currency', currency: currency }) : 'N/A'}
                </td>
                 <td className="hidden sm:table-cell px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{trade.status}</td>
                <td className="hidden sm:table-cell px-2 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">{trade.strategy}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {trades.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No trades match the current filters.
          </div>
      )}
    </div>
  );
};

export default TradeList;