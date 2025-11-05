import React, { useState } from 'react';

interface CreateManualAccountPageProps {
  onCreate: (details: { name: string, type: string, size: number }) => void;
  onBack: () => void;
}

const CreateManualAccountPage: React.FC<CreateManualAccountPageProps> = ({ onCreate, onBack }) => {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [size, setSize] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const accountSize = parseFloat(size);
    if (!name.trim() || isNaN(accountSize) || accountSize <= 0) {
      alert('Please provide a valid account name and a positive account size.');
      return;
    }
    onCreate({ name: name.trim(), type: type.trim(), size: accountSize });
  };

  const inputClasses = "w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500";
  const labelClasses = "block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1";
  const buttonClasses = "w-full bg-accent-600 hover:bg-accent-700 text-white font-bold py-3 px-4 rounded-md transition duration-300";

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md animate-fade-in">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center mb-6">Create Manual Journal</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="accountName" className={labelClasses}>Account Name *</label>
            <input
              id="accountName"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClasses}
              placeholder="e.g., My Swing Account"
              required
            />
          </div>
          <div>
            <label htmlFor="accountType" className={labelClasses}>Account Type (Optional)</label>
            <input
              id="accountType"
              type="text"
              value={type}
              onChange={(e) => setType(e.target.value)}
              className={inputClasses}
              placeholder="e.g., Funded Challenge, Personal"
            />
          </div>
          <div>
            <label htmlFor="accountSize" className={labelClasses}>Account Size / Balance *</label>
            <input
              id="accountSize"
              type="number"
              value={size}
              onChange={(e) => setSize(e.target.value)}
              className={inputClasses}
              placeholder="e.g., 100000"
              required
              min="0.01"
              step="any"
            />
          </div>
          <div className="flex gap-4 pt-2">
            <button
                type="button"
                onClick={onBack}
                className="w-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 font-bold py-3 px-4 rounded-md transition duration-300"
            >
                Back
            </button>
            <button type="submit" className={buttonClasses}>
              Create Journal
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateManualAccountPage;