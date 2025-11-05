import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Account, EconomicEvent, NewsImpact } from '../types';
import { MOCK_ECONOMIC_EVENTS } from '../utils/newsData';
import NewsCalendar from '../components/NewsCalendar'; // Import the new component

interface NewsPageProps {
  account: Account;
  onUpdateAccount: (account: Account) => void;
}

const ImpactIndicator: React.FC<{ impact: NewsImpact }> = ({ impact }) => {
    const styles = {
        High: 'bg-red-500',
        Medium: 'bg-amber-500',
        Low: 'bg-sky-500',
    };
    return (
        <div className="flex items-center gap-2">
            <span className={`w-3 h-3 rounded-full ${styles[impact]}`}></span>
            <span className="text-sm hidden sm:inline">{impact}</span>
        </div>
    );
};

// Group events by YYYY-MM-DD date string
const groupEventsByDay = (events: EconomicEvent[]) => {
    const groups: { [key: string]: EconomicEvent[] } = {};
    events.forEach(event => {
        const dayKey = event.timestamp.split('T')[0]; // YYYY-MM-DD
        if (!groups[dayKey]) {
            groups[dayKey] = [];
        }
        groups[dayKey]!.push(event);
    });
    return groups;
};


const NewsPage: React.FC<NewsPageProps> = ({ account, onUpdateAccount }) => {
    const allAvailableCurrencies = useMemo(() => {
        const currencySet = new Set<string>();
        MOCK_ECONOMIC_EVENTS.forEach(event => {
            currencySet.add(event.currency);
        });
        return Array.from(currencySet).sort();
    }, []);

    const [selectedCurrencies, setSelectedCurrencies] = useState<string[]>(account.newsCurrencies || []);
    const [impactFilters, setImpactFilters] = useState<NewsImpact[]>(['High', 'Medium', 'Low']);
    const [sortBy, setSortBy] = useState<'time' | 'impact'>('time');
    const [searchTerm, setSearchTerm] = useState('');
    
    const timeZone = account.timeZone;
    // Refs for scrolling to dates
    const dateRefs = useRef<Map<string, HTMLDivElement | null>>(new Map());

    useEffect(() => {
        setSelectedCurrencies(account.newsCurrencies || []);
    }, [account.newsCurrencies]);

    const handleCurrencyToggle = (currency: string) => {
        const newCurrencies = selectedCurrencies.includes(currency)
            ? selectedCurrencies.filter(c => c !== currency)
            : [...selectedCurrencies, currency];
        
        setSelectedCurrencies(newCurrencies);
        onUpdateAccount({ ...account, newsCurrencies: newCurrencies });
    };

    const handleImpactToggle = (impact: NewsImpact) => {
        setImpactFilters(prev => 
            prev.includes(impact)
                ? prev.filter(i => i !== impact)
                : [...prev, impact]
        );
    };
    
    const handleDayClick = (date: string) => { // date is YYYY-MM-DD
        const element = dateRefs.current.get(date);
        element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const filteredAndSortedEvents = useMemo(() => {
        let filtered = MOCK_ECONOMIC_EVENTS.filter(event => {
            const currencyMatch = selectedCurrencies.length === 0 || selectedCurrencies.includes(event.currency);
            const impactMatch = impactFilters.includes(event.impact);
            const searchMatch = searchTerm.trim() === '' || 
                event.event.toLowerCase().includes(searchTerm.toLowerCase());

            return currencyMatch && impactMatch && searchMatch;
        });

        const impactOrder: Record<NewsImpact, number> = { 'High': 1, 'Medium': 2, 'Low': 3 };
        
        filtered.sort((a, b) => {
            if (sortBy === 'impact') {
                const impactDiff = impactOrder[a.impact] - impactOrder[b.impact];
                if (impactDiff !== 0) return impactDiff;
            }
            return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        });

        return filtered;

    }, [selectedCurrencies, impactFilters, sortBy, searchTerm]);
    
    const eventsByDay = useMemo(() => groupEventsByDay(filteredAndSortedEvents), [filteredAndSortedEvents]);
    const eventDates = useMemo(() => Object.keys(eventsByDay), [eventsByDay]);
    
    const inputClasses = "w-full bg-gray-50 dark:bg-gray-700/50 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500";


    return (
        <div className="animate-fade-in max-w-7xl mx-auto">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Economic Calendar</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Key economic events impacting the forex market. Click a day on the calendar to jump to events.
                </p>
            </div>

            {/* New Calendar View */}
            <div className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md mb-8">
              <NewsCalendar eventDates={eventDates} onDayClick={handleDayClick} />
            </div>

            {/* Filter Controls */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
              <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 mb-4">Filter & Sort Controls</h2>
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                 <div>
                    <h3 className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Currencies</h3>
                    <div className="flex flex-wrap gap-2 p-2 rounded-md bg-gray-50 dark:bg-gray-700/50 max-h-24 overflow-y-auto">
                        {allAvailableCurrencies.map(currency => (
                            <button
                                key={currency}
                                onClick={() => handleCurrencyToggle(currency)}
                                className={`px-3 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                                    selectedCurrencies.includes(currency)
                                        ? 'bg-accent-600 text-white'
                                        : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500'
                                }`}
                            >
                                {currency}
                            </button>
                        ))}
                    </div>
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Impact</label>
                    <div className="flex gap-2">
                        {(['High', 'Medium', 'Low'] as NewsImpact[]).map(impact => (
                            <button 
                                key={impact}
                                onClick={() => handleImpactToggle(impact)}
                                className={`flex-1 text-sm py-1 rounded-md transition-colors ${impactFilters.includes(impact) ? 'bg-accent-600 text-white' : 'bg-gray-200 dark:bg-gray-700'}`}
                            >{impact}</button>
                        ))}
                    </div>
                </div>
                <div>
                    <label htmlFor="sortBy" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Sort By</label>
                    <select id="sortBy" value={sortBy} onChange={e => setSortBy(e.target.value as 'time' | 'impact')} className={inputClasses}>
                        <option value="time">Time</option>
                        <option value="impact">Impact</option>
                    </select>
                </div>
                 <div>
                    <label htmlFor="search" className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Search</label>
                    <input id="search" type="text" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} placeholder="Filter by event name..." className={inputClasses} />
                </div>
               </div>
            </div>
            
            <div className="space-y-8 max-h-[100vh] overflow-y-auto pr-2">
                {/* FIX: Refactored to use Object.keys().map() to avoid a potential type inference issue with Object.entries() that caused a crash. */}
                {Object.keys(eventsByDay).length > 0 ? Object.keys(eventsByDay).map((day) => {
                    const events = eventsByDay[day]!; // We know the key exists
                    return (
                    <div 
                        key={day}
                        ref={(el) => {
                            if (el) {
                                dateRefs.current.set(day, el);
                            } else {
                                dateRefs.current.delete(day);
                            }
                        }}
                        className="bg-white dark:bg-gray-800 p-4 sm:p-6 rounded-lg shadow-md scroll-mt-4"
                    >
                        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b-2 border-gray-200 dark:border-gray-700">
                            {new Date(day + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone })}
                        </h2>
                        <div className="overflow-x-auto">
                            <table className="min-w-full">
                                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase">
                                    <tr>
                                        <th className="py-2 px-3 text-left">Time</th>
                                        <th className="py-2 px-3 text-left">Currency</th>
                                        <th className="py-2 px-3 text-left">Impact</th>
                                        <th className="py-2 px-3 text-left">Event</th>
                                        <th className="py-2 px-3 text-right">Actual</th>
                                        <th className="py-2 px-3 text-right">Forecast</th>
                                        <th className="py-2 px-3 text-right">Previous</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {events.map(event => (
                                        <tr key={event.id} className="text-sm text-gray-800 dark:text-gray-200">
                                            <td className="py-3 px-3 whitespace-nowrap font-semibold">{new Date(event.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', timeZone})}</td>
                                            <td className="py-3 px-3 whitespace-nowrap font-bold">{event.currency}</td>
                                            <td className="py-3 px-3 whitespace-nowrap"><ImpactIndicator impact={event.impact} /></td>
                                            <td className="py-3 px-3">{event.event}</td>
                                            <td className="py-3 px-3 text-right font-mono">{event.actual ?? '-'}</td>
                                            <td className="py-3 px-3 text-right font-mono">{event.forecast ?? '-'}</td>
                                            <td className="py-3 px-3 text-right font-mono">{event.previous ?? '-'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}) : (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
                        <h3 className="text-lg font-semibold">No Events Found</h3>
                        <p>No economic events match your current filter settings.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default NewsPage;