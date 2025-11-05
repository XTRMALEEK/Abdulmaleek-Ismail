

import React, { useState } from 'react';
import { Trade, TradeStatus } from '../types';
import { calculatePnl, calculateTradeDuration } from '../utils/tradeCalculations';
import TradeExecutionChart from './TradeExecutionChart';
import Certificate from './Certificate';

interface FullTradeDetailViewProps {
  trade: Trade;
  onClose: () => void;
  onEdit: (trade: Trade) => void;
  theme: 'light' | 'dark';
  currency: string;
  timeZone?: string;
}

const DetailRow: React.FC<{ label: string; value?: string | number | null; icon?: React.ReactNode }> = ({ label, value, icon }) => {
  if (value === undefined || value === '' || value === null) return null;
  return (
    <div className="py-2 flex items-start">
        {icon && <div className="mr-3 text-accent-500 h-5 w-5 flex-shrink-0">{icon}</div>}
        <div className="flex-grow">
            <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
            <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100">{value}</dd>
        </div>
    </div>
  );
};

const Section: React.FC<{ title: string; children: React.ReactNode; icon?: React.ReactNode }> = ({ title, children, icon }) => (
    <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <h3 className="flex items-center text-lg leading-6 font-semibold text-gray-900 dark:text-gray-100 mb-4">
            {icon && <span className="mr-3 text-accent-600 h-6 w-6">{icon}</span>}
            {title}
        </h3>
        <dl className="divide-y divide-gray-200 dark:divide-gray-700">
            {children}
        </dl>
    </div>
);

const MetricCard: React.FC<{ title: string; value: string; color?: string }> = ({ title, value, color = 'text-gray-900 dark:text-gray-100'}) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
        <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</h4>
        <p className={`text-xl md:text-2xl font-bold ${color}`}>{value}</p>
    </div>
);


const FullTradeDetailView: React.FC<FullTradeDetailViewProps> = ({ trade, onClose, onEdit, theme, currency, timeZone }) => {
  const [isScreenshotModalOpen, setIsScreenshotModalOpen] = useState(false);
  const pnl = calculatePnl(trade);
  const isWin = pnl > 0;
  const duration = calculateTradeDuration(trade);
  
  const handleDownloadImage = () => {
    const svgContainer = document.getElementById('certificate-container');
    const svgNode = svgContainer?.querySelector('svg');
    if (!svgNode) {
        console.error("Certificate SVG node not found.");
        return;
    }

    const svgString = new XMLSerializer().serializeToString(svgNode);
    const encodedData = btoa(unescape(encodeURIComponent(svgString)));
    const dataUrl = `data:image/svg+xml;base64,${encodedData}`;

    const img = new Image();
    img.onload = () => {
        const canvas = document.createElement('canvas');
        const scale = 2;
        const width = svgNode.width.baseVal.value * scale;
        const height = svgNode.height.baseVal.value * scale;
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const pngUrl = canvas.toDataURL('image/png');
            
            const a = document.createElement('a');
            a.href = pngUrl;
            a.download = `XTR_Trade_${trade.ticker}_${trade.id.slice(-6)}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };
    img.onerror = (e) => {
        console.error("Failed to load SVG image for conversion.", e);
    };
    img.src = dataUrl;
  };

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50 p-4"
        onClick={onClose}
    >
        <div 
            className="bg-white dark:bg-gray-900 rounded-lg shadow-xl w-full max-w-lg md:max-w-2xl lg:max-w-5xl max-h-[90vh] flex flex-col animate-fade-in"
            onClick={e => e.stopPropagation()}
        >
            <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        Trade Analysis: {trade.ticker}
                    </h2>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${trade.direction === 'Long' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {trade.direction}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={() => onEdit(trade)} className="text-sm bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-semibold py-2 px-4 rounded-md transition duration-300">
                        Edit
                    </button>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100 text-2xl font-bold">&times;</button>
                </div>
            </div>
            <div className="overflow-y-auto p-6 space-y-6">
                 {trade.status === TradeStatus.Closed && (
                    <div className="w-full">
                       <TradeExecutionChart trade={trade} theme={theme} timeZone={timeZone} />
                    </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <MetricCard title="Net P/L" value={pnl.toLocaleString('en-US', { style: 'currency', currency: currency })} color={isWin ? 'text-green-500' : 'text-red-500'} />
                    <MetricCard title="R-Multiple" value={trade.rMultiple?.toFixed(2) ?? 'N/A'} />
                    <MetricCard title="Duration" value={duration} />
                    <MetricCard title="Strategy" value={trade.strategy} />
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                     <Section title="Execution">
                        <DetailRow label="Entry Price" value={trade.entryPrice.toFixed(4)} />
                        <DetailRow label="Exit Price" value={trade.exitPrice?.toFixed(4)} />
                        <DetailRow label="Quantity" value={trade.quantity} />
                        <DetailRow label="Commission" value={trade.commission.toLocaleString('en-US', { style: 'currency', currency: currency })} />
                     </Section>
                     <Section title="Risk & Targets">
                        <DetailRow label="Stop-Loss" value={trade.stopLoss?.toFixed(4)} />
                        <DetailRow label="Take Profit" value={trade.takeProfit?.toFixed(4)} />
                        <DetailRow label="Risk per Trade" value={trade.risk?.toLocaleString('en-US', { style: 'currency', currency: currency })} />
                        <DetailRow label="Reward:Risk Ratio" value={trade.rewardToRiskRatio?.toFixed(2)} />
                     </Section>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <Section title="Analysis">
                         <DetailRow label="Trade Setup" value={trade.tradeSetup} />
                         <DetailRow label="Entry Reason" value={trade.entryReason} />
                         <DetailRow label="Exit Reason" value={trade.exitReason} />
                         <DetailRow label="Plan vs Actual" value={trade.planVsActual} />
                         <DetailRow label="Notes" value={trade.notes} />
                         <DetailRow label="Tags" value={trade.tags} />
                    </Section>
                    {trade.screenshot && (
                        <div className="space-y-4">
                           <h3 className="text-lg leading-6 font-semibold text-gray-900 dark:text-gray-100">
                                Attachment
                            </h3>
                            <div 
                                className="relative rounded-lg overflow-hidden cursor-pointer group"
                                onClick={() => setIsScreenshotModalOpen(true)}
                            >
                                <img src={trade.screenshot} alt={`Screenshot for ${trade.ticker}`} className="w-full h-auto max-h-64 object-contain rounded-lg border border-gray-300 dark:border-gray-700" />
                                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all flex items-center justify-center">
                                    <p className="text-white font-bold opacity-0 group-hover:opacity-100 transition-opacity">View Fullscreen</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
                 <div className="flex justify-end gap-4 mt-4 p-4 border-t dark:border-gray-700">
                    <button onClick={handleDownloadImage} className="text-sm bg-accent-600 hover:bg-accent-700 text-white font-semibold py-2 px-4 rounded-md transition duration-300">
                        Download Image
                    </button>
                </div>
            </div>
            
            <div id="certificate-container" className="fixed -left-[9999px] top-0 opacity-0 pointer-events-none -z-10">
                <Certificate trade={trade} />
            </div>

            {isScreenshotModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-75 z-[60] flex items-center justify-center p-4" onClick={() => setIsScreenshotModalOpen(false)}>
                    <img src={trade.screenshot} alt="Fullscreen screenshot" className="max-w-full max-h-full rounded-lg" />
                </div>
            )}
        </div>
    </div>
  );
};

export default FullTradeDetailView;