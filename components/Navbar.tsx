

import React, { useState } from 'react';
import { UserProfile } from '../types';

interface NavbarProps {
    currentPage: 'dashboard' | 'settings' | 'calculator' | 'news';
    onNavigate: (page: 'dashboard' | 'settings' | 'calculator' | 'news') => void;
    currentUser: UserProfile;
    onLogout: () => void;
    onSwitchAccount: () => void;
}

const Navbar: React.FC<NavbarProps> = ({ currentPage, onNavigate, currentUser, onLogout, onSwitchAccount }) => {
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const NavLink: React.FC<{ page: 'dashboard' | 'settings' | 'calculator' | 'news', children: React.ReactNode }> = ({ page, children }) => (
        <button
            onClick={() => onNavigate(page)}
            className={`px-3 sm:px-4 py-2 text-sm font-semibold rounded-md transition-colors ${currentPage === page ? 'bg-accent-600 text-white' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}
        >
            {children}
        </button>
    );

     const MobileNavLink: React.FC<{ page: 'dashboard' | 'settings' | 'calculator' | 'news', children: React.ReactNode }> = ({ page, children }) => (
        <button
            onClick={() => {
                onNavigate(page);
                setIsMobileMenuOpen(false);
            }}
            className={`px-4 py-3 text-left font-semibold rounded-md transition-colors w-full ${currentPage === page ? 'bg-accent-100 dark:bg-accent-700/20 text-accent-700 dark:text-accent-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700/50'}`}
        >
            {children}
        </button>
    );

    return (
        <>
            <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center sticky top-0 z-30">
                <div className="flex items-center gap-2 group">
                    {/* Desktop Logo */}
                     <h1 className="hidden md:block text-xl md:text-2xl font-bold tracking-tight">
                        <span className="text-accent-600">XTR</span>
                        <span className="text-gray-500 dark:text-gray-400"> Trades</span>
                    </h1>
                     {/* Mobile Logo Button */}
                    <button onClick={() => setIsMobileMenuOpen(prev => !prev)} className="md:hidden text-xl font-bold tracking-tight flex items-center gap-2">
                        <span className="text-accent-600">XTR</span>
                        <span className="text-gray-500 dark:text-gray-400"> Trades</span>
                        <svg className={`w-5 h-5 ml-1 transition-transform text-gray-500 dark:text-gray-400 ${isMobileMenuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                    </button>
                </div>

                {/* Desktop Navigation */}
                <nav className="hidden md:flex items-center gap-1 sm:gap-2">
                    <NavLink page="dashboard">Dashboard</NavLink>
                    <NavLink page="news">News</NavLink>
                    <NavLink page="calculator">Calculator</NavLink>
                    <NavLink page="settings">Settings</NavLink>
                </nav>

                <div className="flex items-center gap-4">
                     <div className="relative">
                        <button onClick={() => setIsUserMenuOpen(prev => !prev)} className="rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500">
                            {currentUser.picture ? (
                               <img src={currentUser.picture} alt={currentUser.name} className="h-9 w-9 rounded-full"/>
                            ) : (
                                <div className="h-9 w-9 rounded-full bg-accent-500 flex items-center justify-center text-white font-bold text-sm">
                                   {currentUser.name.charAt(0).toUpperCase()}
                                </div>
                            )}
                        </button>
                        {isUserMenuOpen && (
                            <div className="absolute right-0 mt-2 w-56 origin-top-right bg-white dark:bg-gray-700 rounded-md shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-20">
                                <div className="py-1">
                                    <div className="px-4 py-2 border-b dark:border-gray-600">
                                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{currentUser.name}</p>
                                        {currentUser.email && <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{currentUser.email}</p>}
                                    </div>
                                    <button onClick={() => { onSwitchAccount(); setIsUserMenuOpen(false); }} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">
                                        Switch Account
                                    </button>
                                    <button onClick={onLogout} className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600">
                                        Sign Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </header>
            
            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-white dark:bg-gray-800 shadow-lg absolute top-[65px] left-0 right-0 z-20 animate-fade-in border-t dark:border-gray-700">
                    <nav className="flex flex-col p-2 gap-1">
                        <MobileNavLink page="dashboard">Dashboard</MobileNavLink>
                        <MobileNavLink page="news">News</MobileNavLink>
                        <MobileNavLink page="calculator">Calculator</MobileNavLink>
                        <MobileNavLink page="settings">Settings</MobileNavLink>
                    </nav>
                </div>
            )}
        </>
    );
};

export default Navbar;