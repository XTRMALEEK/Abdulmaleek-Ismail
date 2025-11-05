

import React from 'react';
import { UserProfile, Account } from '../types';

interface AccountSelectionPageProps {
  currentUser: UserProfile;
  accounts: Account[];
  onLogout: () => void;
  onNavigateToCreateManual: () => void;
  onSelectAccount: (accountId: string) => void;
}

const AccountSelectionPage: React.FC<AccountSelectionPageProps> = (props) => {
    const { 
        currentUser, 
        accounts, 
        onLogout, 
        onNavigateToCreateManual,
        onSelectAccount,
    } = props;
    
    const buttonClasses = "w-full bg-accent-600 hover:bg-accent-700 text-white font-bold py-3 px-4 rounded-md transition duration-300";

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center">
        <h1 className="text-xl md:text-2xl font-bold tracking-tight">
          <span className="text-accent-600">XTR</span>
          <span className="text-gray-500 dark:text-gray-400"> Trades</span>
        </h1>
        <div className="flex items-center gap-4">
            <span className="text-sm font-medium hidden sm:block">Welcome, {currentUser.name}</span>
            <button onClick={onLogout} className="text-sm text-gray-600 dark:text-gray-300 hover:text-accent-600 dark:hover:text-accent-500">
                Sign Out
            </button>
        </div>
      </header>
      
      <main className="max-w-4xl mx-auto p-4 sm:p-8">
        <div className="bg-white dark:bg-gray-800 p-6 sm:p-8 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-6">
                {accounts.length > 0 ? 'Select a Journal' : 'Create Your First Journal'}
            </h2>

            {accounts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {accounts.map(acc => (
                        <button 
                            key={acc.id}
                            onClick={() => onSelectAccount(acc.id)}
                            className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-700 text-left hover:border-accent-500 hover:bg-accent-50 dark:hover:bg-accent-700/20 transition-all"
                        >
                            <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100">{acc.name}</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {acc.accountType || 'Manual Journal'}
                            </p>
                            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">Initial Balance</p>
                            <p className="text-xl font-semibold text-accent-600 dark:text-accent-500">
                                {acc.size.toLocaleString('en-US', { style: 'currency', currency: acc.currency })}
                            </p>
                        </button>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-600 dark:text-gray-400 mb-6">
                    Get started by creating a new manual trading journal.
                </p>
            )}

            <div className="border-t dark:border-gray-700 pt-6">
                <button
                    onClick={onNavigateToCreateManual}
                    className={buttonClasses}
                >
                    {accounts.length > 0 ? 'Create Another Journal' : 'Create New Journal'}
                </button>
            </div>
        </div>
      </main>
    </div>
  );
};

export default AccountSelectionPage;