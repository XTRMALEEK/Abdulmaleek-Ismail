import React from 'react';
import { AccentColor, Theme } from '../../types';

interface DashboardPreferencesProps {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    accentColor: AccentColor;
    setAccentColor: (color: AccentColor) => void;
    colorThemes: Record<AccentColor, Record<number, string>>;
}

const ThemeOption: React.FC<{
    value: Theme;
    current: Theme;
    onClick: (value: Theme) => void;
    label: string;
}> = ({ value, current, onClick, label }) => (
    <button
        onClick={() => onClick(value)}
        className={`flex-1 py-2 px-4 text-sm font-semibold rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-accent-500 ${
            current === value
                ? 'bg-accent-600 text-white shadow'
                : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-600'
        }`}
        aria-pressed={current === value}
    >
        {label}
    </button>
);


const DashboardPreferences: React.FC<DashboardPreferencesProps> = ({ theme, setTheme, accentColor, setAccentColor, colorThemes }) => {
    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Dashboard & Theme</h2>
            <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Theme</h3>
                 <div className="flex items-center space-x-2 bg-gray-100 dark:bg-gray-800/50 p-1 rounded-lg">
                    <ThemeOption value="light" current={theme} onClick={setTheme} label="Light" />
                    <ThemeOption value="dim" current={theme} onClick={setTheme} label="Dim" />
                    <ThemeOption value="dark" current={theme} onClick={setTheme} label="Dark" />
                </div>
            </div>

            <div className="p-6 border rounded-lg bg-gray-50/50 dark:bg-gray-900/20 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Accent Color</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {(Object.keys(colorThemes) as AccentColor[]).map(color => (
                        <button
                            key={color}
                            onClick={() => setAccentColor(color)}
                            className={`h-12 w-full rounded-lg capitalize text-sm font-semibold flex items-center justify-center transition-all ${accentColor === color ? 'ring-2 ring-offset-2 dark:ring-offset-gray-800' : ''}`}
                            style={{ 
                                backgroundColor: colorThemes[color][500], 
                                color: 'white', 
                                '--tw-ring-color': colorThemes[color][500] 
                            } as React.CSSProperties}
                            aria-label={`Set theme to ${color}`}
                        >
                            {color}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default DashboardPreferences;