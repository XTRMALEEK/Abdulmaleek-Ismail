

import React, { useState } from 'react';
import { UserProfile, AccentColor, Account, Theme } from '../types';
import UserProfileSettings from '../components/settings/UserProfileSettings';
import JournalPreferences from '../components/settings/JournalPreferences';
import DashboardPreferences from '../components/settings/DashboardPreferences';
import DataPrivacySettings from '../components/settings/DataPrivacySettings';
import ConnectedAccountSettings from '../components/settings/ConnectedAccountSettings';
import NewsPreferences from '../components/settings/NewsPreferences'; // Import the new component

interface SettingsPageProps {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    currentUser: UserProfile;
    account: Account;
    onUpdateAccount: (account: Account) => void;
    symbols: string[];
    setSymbols: (symbols: string[]) => void;
    strategies: string[];
    setStrategies: (strategies: string[]) => void;
    accentColor: AccentColor;
    setAccentColor: (color: AccentColor) => void;
    colorThemes: Record<AccentColor, Record<number, string>>;
    onClearData: () => void;
    onDisconnectAccount: () => void;
}

type SettingsSection = 'profile' | 'journal' | 'dashboard' | 'account' | 'news' | 'data';

const SettingsPage: React.FC<SettingsPageProps> = (props) => {
    const [activeSection, setActiveSection] = useState<SettingsSection>('profile');

    const NavItem: React.FC<{ section: SettingsSection, children: React.ReactNode }> = ({ section, children }) => (
        <button
            onClick={() => setActiveSection(section)}
            className={`w-full text-left px-4 py-2 rounded-md font-medium transition-colors ${activeSection === section ? 'bg-accent-100 text-accent-700 dark:bg-accent-700/20 dark:text-accent-500' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
        >
            {children}
        </button>
    );

    const renderSection = () => {
        switch (activeSection) {
            case 'profile':
                return <UserProfileSettings
                  currentUser={props.currentUser}
                  account={props.account}
                  onUpdateAccount={props.onUpdateAccount}
                />;
            case 'journal':
                return <JournalPreferences
                    symbols={props.symbols}
                    setSymbols={props.setSymbols}
                    strategies={props.strategies}
                    setStrategies={props.setStrategies}
                />;
            case 'dashboard':
                 return <DashboardPreferences 
                    accentColor={props.accentColor}
                    setAccentColor={props.setAccentColor}
                    colorThemes={props.colorThemes}
                    theme={props.theme}
                    setTheme={props.setTheme}
                 />;
            case 'account':
                return <ConnectedAccountSettings
                    account={props.account}
                    onDisconnect={props.onDisconnectAccount}
                />;
            case 'news':
                return <NewsPreferences 
                    account={props.account}
                    onUpdateAccount={props.onUpdateAccount}
                />;
            case 'data':
                return <DataPrivacySettings onClearData={props.onClearData} />;
            default:
                return null;
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 max-w-7xl mx-auto p-6 rounded-lg shadow-md animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-8 border-b dark:border-gray-700 pb-4">Settings</h1>
            <div className="flex flex-col md:flex-row gap-8">
                <aside className="md:w-1/4 lg:w-1/5">
                    <nav className="space-y-2">
                        <NavItem section="profile">User Profile</NavItem>
                        <NavItem section="journal">Journal Preferences</NavItem>
                        <NavItem section="dashboard">Dashboard & Theme</NavItem>
                        <NavItem section="news">News Preferences</NavItem>
                        <NavItem section="account">Account Settings</NavItem>
                        <NavItem section="data">Data & Privacy</NavItem>
                    </nav>
                </aside>
                <main className="flex-1">
                    {renderSection()}
                </main>
            </div>
        </div>
    );
};

export default SettingsPage;