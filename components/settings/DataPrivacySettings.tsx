import React from 'react';

interface DataPrivacySettingsProps {
    onClearData: () => void;
}

const DataPrivacySettings: React.FC<DataPrivacySettingsProps> = ({ onClearData }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Data & Privacy</h2>
            <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700 space-y-4">
                <div>
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">Export Data</h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Download a copy of your entire trade journal.</p>
                    <button className="bg-accent-600 hover:bg-accent-700 text-white font-bold py-2 px-4 rounded-md transition duration-300">
                        Export as CSV
                    </button>
                </div>
                <div className="border-t dark:border-gray-700 pt-4">
                    <h3 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h3>
                     <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Permanently delete all of your trade data. This action cannot be undone.</p>
                    <button 
                        onClick={onClearData}
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition duration-300"
                    >
                        Clear All Data
                    </button>
                </div>
            </div>
        </div>
    );
};

export default DataPrivacySettings;