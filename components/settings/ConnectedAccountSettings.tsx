
import React from 'react';
import { Account } from '../../types';

interface ConnectedAccountSettingsProps {
    account: Account;
    onDisconnect: () => void;
}

const ConnectedAccountSettings: React.FC<ConnectedAccountSettingsProps> = ({ account, onDisconnect }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Account Settings</h2>
             <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700">
                 <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">{account.name}</h3>
                 <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                    This is a manual journal. All trades must be entered by hand or via the AI-powered import tool.
                </p>
                <div className="border-t dark:border-gray-700 pt-4">
                    <h3 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        This will permanently delete this journal and all of its trade data. This action cannot be undone.
                    </p>
                    <button 
                        onClick={onDisconnect}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-300"
                    >
                        Delete Journal
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConnectedAccountSettings;