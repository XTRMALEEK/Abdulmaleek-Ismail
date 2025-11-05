import React, { useMemo } from 'react';
import { Account } from '../../types';
import { MOCK_ECONOMIC_EVENTS } from '../../utils/newsData';

interface NewsPreferencesProps {
    account: Account;
    onUpdateAccount: (account: Account) => void;
}

const NewsPreferences: React.FC<NewsPreferencesProps> = ({ account, onUpdateAccount }) => {
    const allAvailableCurrencies = useMemo(() => {
        const currencySet = new Set<string>();
        MOCK_ECONOMIC_EVENTS.forEach(event => {
            currencySet.add(event.currency);
        });
        return Array.from(currencySet).sort();
    }, []);

    const selectedCurrencies = account.newsCurrencies || [];

    const handleCurrencyToggle = (currency: string) => {
        const newCurrencies = selectedCurrencies.includes(currency)
            ? selectedCurrencies.filter(c => c !== currency)
            : [...selectedCurrencies, currency];
        
        onUpdateAccount({ ...account, newsCurrencies: newCurrencies });
    };

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">News Preferences</h2>
            <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">My Currencies</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    Select the currencies you want to see news for. Your preferences are saved automatically.
                </p>
                <div className="flex flex-wrap gap-2">
                    {allAvailableCurrencies.map(currency => (
                        <button
                            key={currency}
                            onClick={() => handleCurrencyToggle(currency)}
                            className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors ${
                                selectedCurrencies.includes(currency)
                                    ? 'bg-accent-600 text-white'
                                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
                            }`}
                        >
                            {currency}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default NewsPreferences;
