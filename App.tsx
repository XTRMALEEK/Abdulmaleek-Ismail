

import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { Trade, DailySummary, UserProfile, AccentColor, TradeFilters, Account, Theme, AssetType, TradeDirection } from './types';
import TradeDetailModal from './components/TradeDetailModal';
import FullTradeDetailView from './components/FullTradeDetailView';
import BootUpPage from './components/BootUpPage';
import AccountSelectionPage from './pages/AccountSelectionPage';
import CreateManualAccountPage from './pages/CreateManualAccountPage';
import { useStickyState } from './hooks/useStickyState';
import { calculatePnl, calculatePerformanceMetrics } from './utils/tradeCalculations';
import Navbar from './components/Navbar';
import DashboardPage from './pages/DashboardPage';
import SettingsPage from './pages/SettingsPage';
import CalculatorPage from './pages/CalculatorPage';
import NewsPage from './pages/NewsPage'; // Import the new NewsPage
import { MARKET_SYMBOLS } from './utils/marketData';
import { MOCK_TRADES } from './mockData';

// Color definitions for theme customization
const colorThemes: Record<AccentColor, Record<number, string>> = {
  indigo: { 50: '#eef2ff', 100: '#e0e7ff', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca'},
  sky: { 50: '#f0f9ff', 100: '#e0f2fe', 500: '#0ea5e9', 600: '#0284c7', 700: '#0369a1' },
  rose: { 50: '#fff1f2', 100: '#ffe4e6', 500: '#f43f5e', 600: '#e11d48', 700: '#be123c' },
  emerald: { 50: '#ecfdf5', 100: '#d1fae5', 500: '#10b981', 600: '#059669', 700: '#047857' },
  amber: { 50: '#fffbeb', 100: '#fef3c7', 500: '#f59e0b', 600: '#d97706', 700: '#b45309' },
  violet: { 50: '#f5f3ff', 100: '#ede9fe', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
  teal: { 50: '#f0fdfa', 100: '#ccfbf1', 500: '#14b8a6', 600: '#0d9488', 700: '#0f766e' },
  slate: { 50: '#f8fafc', 100: '#f1f5f9', 500: '#64748b', 600: '#475569', 700: '#334155' },
};


const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState<'dashboard' | 'settings' | 'calculator' | 'news'>('dashboard');
  const [currentUser, setCurrentUser] = useStickyState<UserProfile | null>(null, 'currentUser');
  const userId = currentUser?.id ?? null;

  // User-level state
  const [accounts, setAccounts] = useStickyState<Account[]>([], 'accounts', userId);
  const [selectedAccountId, setSelectedAccountId] = useStickyState<string | null>(null, 'selectedAccountId', userId);
  const [accentColor, setAccentColor] = useStickyState<AccentColor>('amber', 'themeAccentColor', userId);
  const [theme, setTheme] = useStickyState<Theme>('light', 'theme', userId);
  const [isCreatingManualAccount, setIsCreatingManualAccount] = useState(false);
  
  // Memoize default array values to prevent re-renders in useStickyState
  const initialSymbols = useMemo(() => MARKET_SYMBOLS, []);
  const initialStrategies = useMemo(() => ['Scalping', 'Day Trading', 'Swing Trading', 'Breakout', 'Reversal'], []);
  const initialTrades = useMemo(() => [], []);

  // Account-level state
  const [trades, setTrades] = useStickyState<Trade[]>(initialTrades, 'trades', userId, selectedAccountId);
  const [symbols, setSymbols] = useStickyState<string[]>(initialSymbols, 'userSymbols', userId, selectedAccountId);
  const [strategies, setStrategies] = useStickyState<string[]>(initialStrategies, 'userStrategies', userId, selectedAccountId);
  
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedTradeForDetail, setSelectedTradeForDetail] = useState<Trade | null>(null);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [isCalendarFullScreen, setIsCalendarFullScreen] = useState(false);
  const [filters, setFilters] = useState<TradeFilters>({});

  const hasApiKey = useMemo(() => !!process.env.API_KEY, []);

  const selectedAccount = useMemo(() => accounts.find(acc => acc.id === selectedAccountId), [accounts, selectedAccountId]);

  // Custom Cursor Effect
  useEffect(() => {
    // Exit if on a touch device, where custom cursor is not desired
    if (window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const cursorOuter = document.getElementById('custom-cursor-outer');
    const cursorInner = document.getElementById('custom-cursor-inner');

    if (!cursorOuter || !cursorInner) return;

    let mouseX = -100;
    let mouseY = -100;
    
    let outerX = -100;
    let outerY = -100;

    const speed = 0.15; // Easing speed
    let animationFrameId: number;

    const animateCursor = () => {
      // Outer cursor (trailing)
      let dx = mouseX - outerX;
      let dy = mouseY - outerY;
      outerX += dx * speed;
      outerY += dy * speed;
      cursorOuter.style.transform = `translate3d(calc(${outerX}px - 50%), calc(${outerY}px - 50%), 0)`;

      // Inner cursor (moves instantly with mouse)
      cursorInner.style.transform = `translate3d(calc(${mouseX}px - 50%), calc(${mouseY}px - 50%), 0)`;

      animationFrameId = requestAnimationFrame(animateCursor);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      
      const target = e.target as HTMLElement;
      const isHoveringInteractive = target.closest('button, a, select, input, textarea, [role="button"], [class*="cursor-pointer"]');
      
      if (isHoveringInteractive) {
        cursorOuter.classList.add('hover');
      } else {
        cursorOuter.classList.remove('hover');
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    
    animateCursor();

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);
  
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-dark');

    if (theme === 'dim') {
        root.classList.add('dark');
    } else if (theme === 'dark') {
        root.classList.add('dark');
        root.classList.add('theme-dark');
    }
  }, [theme]);
  
   useEffect(() => {
    if (!accentColor) return;
    const colorValues = colorThemes[accentColor];
    const root = document.documentElement;
    Object.entries(colorValues).forEach(([key, value]) => {
      root.style.setProperty(`--accent-${key}`, value);
    });
  }, [accentColor]);


  const handleLogin = useCallback((newUser: UserProfile) => {
    const isNewUser = window.localStorage.getItem(`accounts_${newUser.id}`) === null;
    
    setCurrentUser(newUser);
    setSelectedAccountId(null);

    if (isNewUser) {
        setAccentColor('amber');
        setTheme('light');
        setAccounts([]);
    }
  }, [setAccentColor, setAccounts, setCurrentUser, setSelectedAccountId, setTheme]);

  const handleLoginSuccess = useCallback((credentialResponse: any) => {
    try {
        const credential = credentialResponse.credential;
        const payload = JSON.parse(atob(credential.split('.')[1]));
        const userProfile: UserProfile = {
            id: payload.sub,
            name: payload.name,
            email: payload.email,
            picture: payload.picture,
        };
        handleLogin(userProfile);
    } catch (error) {
        console.error("Error decoding JWT or setting user:", error);
    }
  }, [handleLogin]);

  const handleLocalLogin = useCallback((username: string) => {
    if (!username.trim()) {
        alert("Please enter a username.");
        return;
    }
    const localUserProfile: UserProfile = {
        id: `local_${username.trim().replace(/\s+/g, '_')}`,
        name: username.trim(),
        email: '',
        picture: '',
    };
    handleLogin(localUserProfile);
  }, [handleLogin]);
  
  const handleGuestLogin = useCallback(() => {
    const guestUser: UserProfile = {
        id: 'GUEST_SESSION',
        name: 'Guest',
        email: '',
        picture: '',
    };
    handleLogin(guestUser);
  }, [handleLogin]);

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedAccountId(null);
    localStorage.removeItem('currentUser');
    setCurrentPage('dashboard');
  };

  const handleSwitchAccount = () => {
    setSelectedAccountId(null);
  };
  
  const handleCreateManualAccount = (details: { name: string, type: string, size: number }) => {
    const manualAccount: Account = {
      id: `manual_${new Date().getTime()}`,
      name: details.name,
      size: details.size,
      currency: 'USD', // Defaulting to USD
      accountType: details.type,
      newsCurrencies: [],
    };
    setAccounts(prev => [...prev, manualAccount]);
    setSelectedAccountId(manualAccount.id);
    setIsCreatingManualAccount(false); // Done creating, go to dashboard
  };

  const handleSaveTrade = (tradeData: Omit<Trade, 'id'>, id?: string) => {
    if (id) {
      const updatedTrade: Trade = { ...tradeData, id };
      setTrades(prev => prev.map(t => t.id === id ? updatedTrade : t));
      setEditingTrade(null);
    } else {
      const newTrade: Trade = {
        ...tradeData,
        id: new Date().toISOString() + Math.random(),
      };
      setTrades(prevTrades => [...prevTrades, newTrade]);
    }
  };

  const handleUpdateAccount = (updatedAccount: Account) => {
    setAccounts(prev => prev.map(acc => acc.id === updatedAccount.id ? updatedAccount : acc));
  };
  
  const handleImportTrades = (importedTrades: (Omit<Trade, 'id'> & { netPnl?: number })[]) => {
    const newTrades: Trade[] = [];
    const existingTradeSignatures = new Set(
        trades.map(t => `${t.ticker}-${t.entryDate}-${t.exitDate ?? ''}`)
    );

    importedTrades.forEach(importedTradeWithPnl => {
        let tradeData = { ...importedTradeWithPnl };

        if (tradeData.netPnl !== undefined && tradeData.netPnl !== null && tradeData.exitPrice === undefined) {
            const { netPnl, entryPrice, quantity, direction, commission = 0, assetType, contractMultiplier } = tradeData;

            if (entryPrice && quantity > 0 && direction) {
                const grossPnl = netPnl + commission;
                const multiplier = (assetType !== AssetType.Stock && contractMultiplier) ? contractMultiplier : 1;
                const pnlPerUnit = grossPnl / (quantity * multiplier);
                
                let calculatedExitPrice = 0;
                if (direction === TradeDirection.Long) {
                    calculatedExitPrice = entryPrice + pnlPerUnit;
                } else {
                    calculatedExitPrice = entryPrice - pnlPerUnit;
                }

                if (!isNaN(calculatedExitPrice) && isFinite(calculatedExitPrice)) {
                    tradeData.exitPrice = calculatedExitPrice;
                }
            }
        }
        
        const signature = `${tradeData.ticker}-${tradeData.entryDate}-${tradeData.exitDate ?? ''}`;
        if (!existingTradeSignatures.has(signature)) {
            newTrades.push({
                ...tradeData,
                id: new Date().toISOString() + Math.random(),
            });
            existingTradeSignatures.add(signature);
        }
    });

    if (newTrades.length > 0) {
        setTrades(prev => [...prev, ...newTrades]);
        alert(`${newTrades.length} new trade(s) imported successfully!`);
    } else {
        alert("No new trades found to import. Any duplicates were skipped.");
    }
  };

  const handleDeleteAccount = (accountId: string) => {
      if (!window.confirm("Are you sure you want to disconnect and delete this account? All associated trade data will be permanently removed.")) {
          return;
      }
      setAccounts(prev => prev.filter(acc => acc.id !== accountId));
      window.localStorage.removeItem(`trades_${userId}_${accountId}`);
      if (selectedAccountId === accountId) {
          setSelectedAccountId(null);
      }
  };

  const handleStartEdit = (trade: Trade) => {
    setEditingTrade(trade);
    setSelectedTradeForDetail(null);
    setCurrentPage('dashboard');
  };

  const filteredTrades = useMemo(() => {
    return trades.filter(trade => {
        const { ticker, direction, assetType, outcome, startDate, endDate } = filters;
        if (ticker && !trade.ticker.toLowerCase().includes(ticker.toLowerCase())) return false;
        if (direction && direction !== 'all' && trade.direction !== direction) return false;
        if (assetType && assetType !== 'all' && trade.assetType !== assetType) return false;
        if (outcome && outcome !== 'all') {
            const pnl = calculatePnl(trade);
            if (outcome === 'win' && pnl <= 0) return false;
            if (outcome === 'loss' && pnl >= 0) return false;
        }
        if (startDate && new Date(trade.entryDate) < new Date(startDate + 'T00:00:00')) {
            return false;
        }
        if (endDate && new Date(trade.entryDate) > new Date(endDate + 'T23:59:59')) {
            return false;
        }
        return true;
    });
  }, [trades, filters]);
  
  const dailySummaries = useMemo(() => {
    const summaries: { [key: string]: DailySummary } = {};
    filteredTrades.forEach(trade => {
      const dateKey = trade.entryDate.split('T')[0];
      if (!summaries[dateKey]) {
        summaries[dateKey] = { date: dateKey, pnl: 0, tradeCount: 0 };
      }
      summaries[dateKey]!.pnl += calculatePnl(trade);
      summaries[dateKey]!.tradeCount++;
    });
    return summaries;
  }, [filteredTrades]);
  
  const performanceMetrics = useMemo(() => {
    return calculatePerformanceMetrics(filteredTrades, selectedAccount?.size ?? 0);
  }, [filteredTrades, selectedAccount?.size]);

  if (!currentUser) {
    return <BootUpPage onLoginSuccess={handleLoginSuccess} onLocalLogin={handleLocalLogin} onGuestLogin={handleGuestLogin} />;
  }
  
  if (isCreatingManualAccount) {
    return <CreateManualAccountPage 
        onCreate={handleCreateManualAccount}
        onBack={() => setIsCreatingManualAccount(false)}
    />;
  }

  if (!selectedAccount) {
    return <AccountSelectionPage
              currentUser={currentUser}
              accounts={accounts}
              onLogout={handleLogout}
              onNavigateToCreateManual={() => setIsCreatingManualAccount(true)}
              onSelectAccount={setSelectedAccountId}
           />;
  }
  
  const tradesForSelectedDate = selectedDate ? filteredTrades.filter(t => t.entryDate.startsWith(selectedDate)) : [];

  const mainContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage
          theme={theme === 'dark' ? 'dark' : (theme === 'dim' ? 'dark' : 'light')}
          trades={filteredTrades}
          performanceMetrics={performanceMetrics}
          dailySummaries={dailySummaries}
          onDayClick={setSelectedDate}
          onSelectTrade={setSelectedTradeForDetail}
          isCalendarFullScreen={isCalendarFullScreen}
          setIsCalendarFullScreen={setIsCalendarFullScreen}
          editingTrade={editingTrade}
          onCancelEdit={() => setEditingTrade(null)}
          onSaveTrade={handleSaveTrade}
          onImportTrades={handleImportTrades}
          symbols={symbols}
          strategies={strategies}
          filters={filters}
          onFilterChange={setFilters}
          account={selectedAccount}
          hasApiKey={hasApiKey}
        />;
      case 'settings':
        return <SettingsPage
          theme={theme}
          setTheme={setTheme}
          currentUser={currentUser}
          account={selectedAccount}
          onUpdateAccount={handleUpdateAccount}
          symbols={symbols}
          setSymbols={setSymbols}
          strategies={strategies}
          setStrategies={setStrategies}
          accentColor={accentColor}
          setAccentColor={setAccentColor}
          colorThemes={colorThemes}
          onClearData={() => { if (window.confirm("Are you sure? This will delete all trades for this account.")) setTrades([]); }}
          onDisconnectAccount={() => handleDeleteAccount(selectedAccount.id)}
        />;
      case 'calculator':
        return <CalculatorPage accountSize={selectedAccount.size} />;
      case 'news':
        return <NewsPage 
          account={selectedAccount} 
          onUpdateAccount={handleUpdateAccount}
        />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen">
      <Navbar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        currentUser={currentUser}
        onLogout={handleLogout}
        onSwitchAccount={handleSwitchAccount}
      />
      <main className="p-4 sm:p-8">
        {mainContent()}
      </main>
      
      {selectedDate && (
        <TradeDetailModal
          date={selectedDate}
          trades={tradesForSelectedDate}
          onClose={() => setSelectedDate(null)}
          onSelectTrade={(trade) => {
            setSelectedDate(null);
            setSelectedTradeForDetail(trade);
          }}
          currency={selectedAccount.currency}
          timeZone={selectedAccount.timeZone}
        />
      )}
      {selectedTradeForDetail && (
        <FullTradeDetailView
          trade={selectedTradeForDetail}
          onClose={() => setSelectedTradeForDetail(null)}
          onEdit={handleStartEdit}
          theme={theme === 'dark' ? 'dark' : (theme === 'dim' ? 'dark' : 'light')}
          currency={selectedAccount.currency}
          timeZone={selectedAccount.timeZone}
        />
      )}
    </div>
  );
};

export default App;