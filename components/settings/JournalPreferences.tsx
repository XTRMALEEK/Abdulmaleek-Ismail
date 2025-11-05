import React, { useState } from 'react';

interface JournalPreferencesProps {
    symbols: string[];
    setSymbols: (symbols: string[]) => void;
    strategies: string[];
    setStrategies: (strategies: string[]) => void;
}

const ListManager: React.FC<{
    title: string;
    items: string[];
    onAdd: (item: string) => void;
    onRemove: (item: string) => void;
    placeholder: string;
}> = ({ title, items, onAdd, onRemove, placeholder }) => {
    const [newItem, setNewItem] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newItem.trim()) {
            onAdd(newItem.trim());
            setNewItem('');
        }
    };

    const inputClasses = "w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500";
    const buttonClasses = "bg-accent-600 hover:bg-accent-700 text-white font-semibold py-2 px-4 rounded-md transition duration-300";

    return (
        <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">{title}</h3>
            <form onSubmit={handleSubmit} className="flex gap-2 mb-3">
                <input type="text" value={newItem} onChange={e => setNewItem(e.target.value)} placeholder={placeholder} className={inputClasses}/>
                <button type="submit" className={buttonClasses}>Add</button>
            </form>
            <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                {items.map(item => (
                    <div key={item} className="flex justify-between items-center bg-white dark:bg-gray-700/50 p-2 rounded-md border dark:border-gray-600">
                        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{item}</span>
                        <button onClick={() => onRemove(item)} className="text-red-500 hover:text-red-700 font-bold text-lg">&times;</button>
                    </div>
                ))}
            </div>
        </div>
    );
};

const JournalPreferences: React.FC<JournalPreferencesProps> = (props) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Journal Preferences</h2>
            <div className="space-y-4">
                 <ListManager 
                    title="My Symbols"
                    items={props.symbols}
                    onAdd={(sym) => props.setSymbols([...props.symbols, sym.toUpperCase()].sort())}
                    onRemove={(sym) => props.setSymbols(props.symbols.filter(s => s !== sym))}
                    placeholder="Add new symbol"
                />
                 <ListManager 
                    title="My Strategies"
                    items={props.strategies}
                    onAdd={(strat) => props.setStrategies([...props.strategies, strat].sort())}
                    onRemove={(strat) => props.setStrategies(props.strategies.filter(s => s !== strat))}
                    placeholder="Add new strategy"
                />
            </div>
        </div>
    );
};

export default JournalPreferences;