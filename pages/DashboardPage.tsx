

import React, { useState, useMemo } from 'react';
import { Trade, DailySummary, TradeFilters, Account, AssetType, TradeStatus } from '../types';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, RadarChart, PolarGrid, PolarAngleAxis, Radar, BarChart, Bar, Cell } from 'recharts';
import TradeEntryForm from '../components/TradeEntryForm';
import CalendarView from '../components/CalendarView';
import TradeList from '../components/TradeList';
import TradeImporter from '../components/TradeImporter';
import { calculatePnl } from '../utils/tradeCalculations';
import MobileStatistics from '../components/MobileStatistics';

interface DashboardPageProps {
    theme: 'light' | 'dark';
    trades: Trade[];
    performanceMetrics: {
        totalTrades: number;
        totalWins: number;
        totalLosses: number;
        winRate: number;
        totalPnl: number;
        profitFactor: number;
        maxDrawdown: number;
        accountGrowth: number;
        equityCurve: any[];
        averageProfit: number;
        averageLoss: number;
        tradeExpectancy: number;
        avgWinLossRatio: number;
        xtrScore: number;
        equity: number;
        balance: number;
        totalLots: number;
        sharpeRatio: number;
        averageRRR: number;
    };
    dailySummaries: { [key: string]: DailySummary };
    onDayClick: (date: string) => void;
    onSelectTrade: (trade: Trade) => void;
    isCalendarFullScreen: boolean;
    setIsCalendarFullScreen: (isFull: boolean) => void;
    editingTrade: Trade | null;
    onCancelEdit: () => void;
    onSaveTrade: (tradeData: Omit<Trade, 'id'>, id?: string) => void;
    onImportTrades: (trades: Omit<Trade, 'id'>[]) => void;
    symbols: string[];
    strategies: string[];
    filters: TradeFilters;
    onFilterChange: (filters: TradeFilters) => void;
    account: Account;
    hasApiKey: boolean;
}

const PresetButton: React.FC<{label: string, onClick: () => void}> = ({ label, onClick }) => (
    <button
        onClick={onClick}
        className="px-2.5 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
    >
        {label}
    </button>
);

const DashboardPage: React.FC<DashboardPageProps> = (props) => {
    const [isEntryPanelVisible, setIsEntryPanelVisible] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [areFiltersVisible, setAreFiltersVisible] = useState(false);
    const [activeTab, setActiveTab] = useState<'open' | 'recent'>('recent');

    const { account, theme, performanceMetrics } = props;
    const axisColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
    const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';

    const handleFilterChange = (newFilters: Partial<TradeFilters>) => {
        props.onFilterChange({ ...props.filters, ...newFilters });
    };

    const handlePresetDateChange = (preset: 'this_month' | 'last_month' | 'last_3_months' | 'last_6_months' | 'last_year' | 'overall') => {
        const today = new Date();
        let startDate = new Date();
        let endDate = new Date();

        const formatDate = (date: Date) => date.toISOString().split('T')[0];

        switch (preset) {
            case 'this_month':
                startDate = new Date(today.getFullYear(), today.getMonth(), 1);
                endDate = today;
                break;
            case 'last_month':
                startDate = new Date(today.getFullYear(), today.getMonth() - 1, 1);
                endDate = new Date(today.getFullYear(), today.getMonth(), 0);
                break;
            case 'last_3_months':
                startDate.setMonth(today.getMonth() - 3);
                endDate = today;
                break;
            case 'last_6_months':
                startDate.setMonth(today.getMonth() - 6);
                endDate = today;
                break;
            case 'last_year':
                startDate.setFullYear(today.getFullYear() - 1);
                endDate = today;
                break;
            case 'overall':
                props.onFilterChange({ ...props.filters, startDate: undefined, endDate: undefined });
                return;
        }

        props.onFilterChange({
            ...props.filters,
            startDate: formatDate(startDate),
            endDate: formatDate(endDate),
        });
    };

    const dailyPnlData = useMemo(() => {
        return Object.values(props.dailySummaries)
            .sort((a: DailySummary, b: DailySummary) => new Date(a.date).getTime() - new Date(b.date).getTime())
            .map((summary: DailySummary) => ({
                date: new Date(summary.date + 'T00:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: account.timeZone }),
                pnl: summary.pnl,
            }));
    }, [props.dailySummaries, account.timeZone]);

    const xtrScoreData = useMemo(() => {
        const { winRate, avgWinLossRatio, profitFactor } = performanceMetrics;
        return [
            { subject: 'Win %', value: winRate, fullMark: 100 },
            { subject: 'Avg W/L', value: isFinite(avgWinLossRatio) ? Math.min(avgWinLossRatio, 5) : 0, fullMark: 5 },
            { subject: 'Profit Factor', value: isFinite(profitFactor) ? Math.min(profitFactor, 5) : 0, fullMark: 5 }
        ];
    }, [performanceMetrics]);
    
    const openPositions = useMemo(() => props.trades.filter(t => t.status === TradeStatus.Open), [props.trades]);
    const recentTrades = useMemo(() => props.trades.filter(t => t.status === TradeStatus.Closed), [props.trades]);
    
    const currentAccountBalance = account.size + performanceMetrics.totalPnl;


    return (
        <div className="animate-fade-in">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">Welcome, {props.account.name}</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Here's your performance overview.</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={() => setAreFiltersVisible(!areFiltersVisible)} className="bg-white dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 border dark:border-gray-600 font-semibold py-2 px-4 rounded-md transition duration-300 text-sm">
                        Filters
                    </button>
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        disabled={!props.hasApiKey}
                        title={!props.hasApiKey ? "API Key must be configured to use AI features." : "Import from CSV or HTML"}
                        className="bg-white dark:bg-gray-700/50 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 border dark:border-gray-600 font-semibold py-2 px-4 rounded-md transition duration-300 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Import
                    </button>
                    <button onClick={() => setIsEntryPanelVisible(true)} className="bg-accent-600 hover:bg-accent-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 text-sm">
                        Log Trade
                    </button>
                </div>
            </div>
            
            {areFiltersVisible && (
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-6 animate-fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                         <div>
                            <label htmlFor="assetType-filter" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Asset Type</label>
                            <select id="assetType-filter" name="assetType" value={props.filters.assetType || 'all'} onChange={e => handleFilterChange({ assetType: e.target.value as any })} className="w-full text-black dark:text-white bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-2 text-sm focus:ring-accent-500 focus:border-accent-500">
                                <option value="all">All Assets</option>
                                {Object.values(AssetType).map(v => <option key={v} value={v}>{v}</option>)}
                            </select>
                        </div>
                        <div>
                            <label htmlFor="startDate" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Start Date</label>
                            <input type="date" id="startDate" name="startDate" value={props.filters.startDate || ''} onChange={e => handleFilterChange({ startDate: e.target.value })} className="w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-1.5 text-sm focus:ring-accent-500 focus:border-accent-500 text-black dark:text-white"/>
                        </div>
                        <div>
                            <label htmlFor="endDate" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">End Date</label>
                            <input type="date" id="endDate" name="endDate" value={props.filters.endDate || ''} onChange={e => handleFilterChange({ endDate: e.target.value })} className="w-full bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600 rounded-md p-1.5 text-sm focus:ring-accent-500 focus:border-accent-500 text-black dark:text-white" />
                        </div>
                        <div className="flex items-end">
                            <div className="flex flex-wrap gap-1">
                               <PresetButton label="This Month" onClick={() => handlePresetDateChange('this_month')} />
                               <PresetButton label="Last Month" onClick={() => handlePresetDateChange('last_month')} />
                               <PresetButton label="Last 3m" onClick={() => handlePresetDateChange('last_3_months')} />
                               <PresetButton label="Last 6m" onClick={() => handlePresetDateChange('last_6_months')} />
                               <PresetButton label="Last Year" onClick={() => handlePresetDateChange('last_year')} />
                               <PresetButton label="Overall" onClick={() => handlePresetDateChange('overall')} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="mb-6">
              <MobileStatistics 
                performanceMetrics={performanceMetrics}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                     <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">XTR Score</h3>
                     <ResponsiveContainer width="100%" height={250}>
                        <RadarChart cx="50%" cy="50%" outerRadius="80%" data={xtrScoreData}>
                            <PolarGrid stroke={gridColor} />
                            <PolarAngleAxis dataKey="subject" tick={{ fill: axisColor, fontSize: 12 }} />
                            <Radar name="Score" dataKey="value" stroke="var(--accent-500)" fill="var(--accent-500)" fillOpacity={0.6} />
                        </RadarChart>
                    </ResponsiveContainer>
                    <div className="text-center">
                        <p className="text-gray-500 dark:text-gray-400">Your XTR Score: <span className="font-bold text-2xl text-accent-600 dark:text-accent-400">{performanceMetrics.xtrScore}</span></p>
                    </div>
                </div>
                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                     <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Daily Net Cumulative P&L</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={performanceMetrics.equityCurve}>
                                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                                <XAxis dataKey="date" stroke={axisColor} tick={{ fontSize: 12 }} />
                                <YAxis stroke={axisColor} tick={{ fontSize: 12 }} domain={['auto', 'auto']} tickFormatter={(value) => `$${value.toLocaleString()}`} />
                                <Tooltip formatter={(value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} labelStyle={{ color: '#333' }} />
                                <Line type="monotone" dataKey="cumulativePnl" name="Cumulative P&L" stroke="var(--accent-500)" strokeWidth={2} dot={false} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">Net Daily P&L</h3>
                        <ResponsiveContainer width="100%" height={250}>
                             <BarChart data={dailyPnlData}>
                                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                                <XAxis dataKey="date" stroke={axisColor} tick={{ fontSize: 12 }} />
                                <YAxis stroke={axisColor} tick={{ fontSize: 12 }} tickFormatter={(value) => `$${value.toLocaleString()}`} />
                                <Tooltip formatter={(value: number) => value.toLocaleString('en-US', { style: 'currency', currency: 'USD' })} labelStyle={{ color: '#333' }} />
                                <Bar dataKey="pnl" name="Net P&L">
                                    {dailyPnlData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.pnl >= 0 ? '#10b981' : '#f43f5e'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <div className="hidden lg:block lg:col-span-2">
                    <CalendarView dailySummaries={props.dailySummaries} onDayClick={props.onDayClick} isFullScreen={props.isCalendarFullScreen} onToggleFullScreen={() => props.setIsCalendarFullScreen(!props.isCalendarFullScreen)} timeZone={account.timeZone} />
                </div>
                <div className="lg:col-span-1 bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md">
                    <div className="flex border-b border-gray-200 dark:border-gray-700">
                        <button onClick={() => setActiveTab('recent')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'recent' ? 'border-b-2 border-accent-500 text-accent-600 dark:text-accent-400' : 'text-gray-500 dark:text-gray-400'}`}>Recent Trades</button>
                        <button onClick={() => setActiveTab('open')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'open' ? 'border-b-2 border-accent-500 text-accent-600 dark:text-accent-400' : 'text-gray-500 dark:text-gray-400'}`}>Open Positions</button>
                    </div>
                    <div className="max-h-[50rem] overflow-y-auto">
                        {activeTab === 'recent' && <TradeList trades={recentTrades} onSelectTrade={props.onSelectTrade} currency={account.currency} timeZone={account.timeZone} />}
                        {activeTab === 'open' && <TradeList trades={openPositions} onSelectTrade={props.onSelectTrade} currency={account.currency} timeZone={account.timeZone} />}
                    </div>
                </div>
            </div>
            
            {/* Trade Entry Panel - Modal on mobile, side-panel on desktop */}
            <div className={`fixed inset-0 z-40 transition-opacity duration-300 ${isEntryPanelVisible ? 'bg-black/50' : 'bg-transparent pointer-events-none'}`} onClick={() => setIsEntryPanelVisible(false)}></div>
            <div className={`fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-900 shadow-lg z-50 transform transition-transform duration-300 ${isEntryPanelVisible ? 'translate-x-0' : 'translate-x-full'}`}>
                 <div className="h-full overflow-y-auto">
                    {props.editingTrade ? (
                        <TradeEntryForm
                            onSubmitTrade={(trade, id) => { props.onSaveTrade(trade, id); setIsEntryPanelVisible(false); }}
                            symbols={props.symbols}
                            strategies={props.strategies}
                            tradeToEdit={props.editingTrade}
                            onCancelEdit={() => { props.onCancelEdit(); setIsEntryPanelVisible(false); }}
                            hasApiKey={props.hasApiKey}
                        />
                    ) : (
                         <TradeEntryForm
                            onSubmitTrade={(trade, id) => { props.onSaveTrade(trade, id); setIsEntryPanelVisible(false); }}
                            symbols={props.symbols}
                            strategies={props.strategies}
                            onCancelEdit={() => setIsEntryPanelVisible(false)}
                            hasApiKey={props.hasApiKey}
                         />
                    )}
                 </div>
            </div>

            {/* Import Modal */}
            {isImportModalOpen && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setIsImportModalOpen(false)}>
                    <div className="w-full max-w-md" onClick={e => e.stopPropagation()}>
                        <TradeImporter onImport={(trades) => { props.onImportTrades(trades); setIsImportModalOpen(false); }} />
                    </div>
                 </div>
            )}
        </div>
    );
};

export default DashboardPage;