import React, { useState, useEffect, useRef } from 'react';
import { Trade, TradeDirection, AssetType, TradeStatus, MarketSession } from '../types';
import { parseTradeScreenshot } from '../utils/aiUtils';
import { calculatePnl } from '../utils/tradeCalculations';
import { calculateForexPnl } from '../utils/forexCalculations';

interface TradeEntryFormProps {
  onSubmitTrade: (trade: Omit<Trade, 'id'|'pnl'>, id?: string) => void;
  symbols: string[];
  strategies: string[];
  tradeToEdit?: Trade | null;
  onCancelEdit: () => void;
  hasApiKey: boolean;
}

// Collapsible Fieldset Component
const Fieldset: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
    const [isOpen, setIsOpen] = useState(true);
    return (
        <fieldset className="border border-gray-300 dark:border-gray-700 rounded-lg p-4">
            <legend className="px-2 font-semibold text-gray-700 dark:text-gray-300 cursor-pointer" onClick={() => setIsOpen(!isOpen)}>
                {title} <span className={`inline-block transition-transform ${isOpen ? 'rotate-180' : ''}`}>&#9660;</span>
            </legend>
            <div className={`transition-all duration-500 ease-in-out overflow-hidden ${isOpen ? 'max-h-[2000px] mt-4' : 'max-h-0'}`}>
                <div className="space-y-4">
                    {children}
                </div>
            </div>
        </fieldset>
    );
};

const TradeEntryForm: React.FC<TradeEntryFormProps> = ({ onSubmitTrade, symbols, strategies, tradeToEdit, onCancelEdit, hasApiKey }) => {
  const getInitialFormState = () => ({
    entryDate: new Date().toISOString().slice(0, 16),
    exitDate: '',
    ticker: '',
    assetType: AssetType.Stock,
    instrumentClass: '',
    direction: TradeDirection.Long,
    quantity: '',
    status: TradeStatus.Closed,
    entryPrice: '',
    exitPrice: '',
    stopLoss: '',
    takeProfit: '',
    commission: '0',
    contractMultiplier: '100',
    expirationDate: '',
    strikePrice: '',
    risk: '',
    rewardToRiskRatio: '',
    netPnl: '',
    rMultiple: '',
    strategy: strategies[0] || '',
    tradeSetup: '',
    entryReason: '',
    exitReason: '',
    notes: '',
    tags: '',
    planVsActual: '',
    screenshot: null as string | null,
  });

  const [formState, setFormState] = useState(getInitialFormState());
  const isEditing = !!tradeToEdit;
  const [isScanning, setIsScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const lastUserEdited = useRef<'pnl' | 'exitPrice' | null>(null);
  const [listeningField, setListeningField] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const aiScanInputRef = useRef<HTMLInputElement>(null);


  // Ref to keep track of the current field without causing effect re-runs
  const activeFieldRef = useRef<string | null>(null);
  useEffect(() => {
    activeFieldRef.current = listeningField;
  }, [listeningField]);

  // Initialize Speech Recognition once
  useEffect(() => {
    // FIX: Wrapped in try-catch to prevent crash on unsupported browsers (e.g., mobile)
    try {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
          console.warn("Speech Recognition API not supported by this browser.");
          return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';

        recognition.onresult = (event: any) => {
            let finalTranscript = '';
            for (let i = event.resultIndex; i < event.results.length; ++i) {
                if (event.results[i].isFinal) {
                    finalTranscript += event.results[i][0].transcript;
                }
            }

            const currentField = activeFieldRef.current;
            if (currentField && finalTranscript) {
                setFormState(prev => ({
                    ...prev,
                    [currentField]: (prev[currentField as keyof typeof prev] || '') + finalTranscript + ' ',
                }));
            }
        };

        recognition.onend = () => {
            if (activeFieldRef.current !== null) {
                setListeningField(null);
            }
        };
        
        recognition.onerror = (event: any) => {
            console.error('Speech recognition error', event.error);
            setListeningField(null);
        };

        recognitionRef.current = recognition;

        // Cleanup on unmount
        return () => {
            recognitionRef.current?.stop();
        };
    } catch (error) {
        console.error("Speech Recognition could not be initialized:", error);
        recognitionRef.current = null; // Ensure it's null if setup fails
    }
  }, []);


  useEffect(() => {
    if (tradeToEdit) {
      const pnl = calculatePnl(tradeToEdit);
      setFormState({
        entryDate: tradeToEdit.entryDate ? new Date(tradeToEdit.entryDate).toISOString().slice(0, 16) : '',
        exitDate: tradeToEdit.exitDate ? new Date(tradeToEdit.exitDate).toISOString().slice(0, 16) : '',
        ticker: tradeToEdit.ticker || '',
        assetType: tradeToEdit.assetType || AssetType.Stock,
        instrumentClass: tradeToEdit.instrumentClass || '',
        direction: tradeToEdit.direction || TradeDirection.Long,
        quantity: tradeToEdit.quantity?.toString() || '',
        status: tradeToEdit.status || TradeStatus.Closed,
        entryPrice: tradeToEdit.entryPrice?.toString() || '',
        exitPrice: tradeToEdit.exitPrice?.toString() || '',
        stopLoss: tradeToEdit.stopLoss?.toString() || '',
        takeProfit: tradeToEdit.takeProfit?.toString() || '',
        commission: tradeToEdit.commission?.toString() || '0',
        contractMultiplier: tradeToEdit.contractMultiplier?.toString() || '100',
        expirationDate: tradeToEdit.expirationDate || '',
        strikePrice: tradeToEdit.strikePrice?.toString() || '',
        risk: tradeToEdit.risk?.toString() || '',
        rewardToRiskRatio: tradeToEdit.rewardToRiskRatio?.toString() || '',
        netPnl: pnl ? pnl.toString() : '',
        rMultiple: tradeToEdit.rMultiple?.toString() || '',
        strategy: tradeToEdit.strategy || '',
        tradeSetup: tradeToEdit.tradeSetup || '',
        entryReason: tradeToEdit.entryReason || '',
        exitReason: tradeToEdit.exitReason || '',
        notes: tradeToEdit.notes || '',
        tags: tradeToEdit.tags || '',
        planVsActual: tradeToEdit.planVsActual || '',
        screenshot: tradeToEdit.screenshot || null,
      });
    } else {
      setFormState(getInitialFormState());
    }
  }, [tradeToEdit, strategies]);
  
  // Effect for automatic calculations
  useEffect(() => {
    const {
        entryPrice: entryPriceStr,
        stopLoss: stopLossStr,
        takeProfit: takeProfitStr,
        exitPrice: exitPriceStr,
        netPnl: netPnlStr,
        quantity: quantityStr,
        direction,
        assetType,
        ticker,
        contractMultiplier: contractMultiplierStr,
        commission: commissionStr,
    } = formState;

    const entryPrice = parseFloat(entryPriceStr);
    const stopLoss = parseFloat(stopLossStr);
    const takeProfit = parseFloat(takeProfitStr);
    const quantity = parseFloat(quantityStr);
    const commission = parseFloat(commissionStr) || 0;
    const contractMultiplier = assetType === AssetType.Stock ? 1 : parseInt(contractMultiplierStr, 10) || 1;
    
    const exitPrice = parseFloat(exitPriceStr);
    const netPnl = parseFloat(netPnlStr);
    
    const updates: Partial<ReturnType<typeof getInitialFormState>> = {};

    // Calculate Risk
    if (!isNaN(entryPrice) && !isNaN(stopLoss) && !isNaN(quantity) && quantity > 0) {
        if (assetType === AssetType.Forex && ticker) {
            const { pnl: potentialLoss } = calculateForexPnl(entryPrice, stopLoss, quantity, direction, ticker);
            const riskAmount = Math.abs(potentialLoss);
             if (riskAmount > 0) {
                updates.risk = riskAmount.toFixed(2);
            }
        } else {
            const riskPerUnit = direction === TradeDirection.Long ? entryPrice - stopLoss : stopLoss - entryPrice;
            if (riskPerUnit > 0) {
                updates.risk = (riskPerUnit * quantity * contractMultiplier).toFixed(2);
            }
        }
    }

    const riskValue = parseFloat(updates.risk || formState.risk);

    // Calculate Reward:Risk Ratio
    if (!isNaN(takeProfit) && !isNaN(entryPrice) && !isNaN(quantity) && !isNaN(riskValue) && riskValue > 0) {
        const rewardPerUnit = direction === TradeDirection.Long ? takeProfit - entryPrice : entryPrice - takeProfit;
        if (rewardPerUnit > 0) {
            const potentialReward = rewardPerUnit * quantity * contractMultiplier;
            updates.rewardToRiskRatio = (potentialReward / riskValue).toFixed(2);
        }
    }

    // PnL / Exit Price two-way calculation
    if (lastUserEdited.current !== 'pnl' && !isNaN(exitPrice) && !isNaN(entryPrice) && !isNaN(quantity)) {
        const grossPnl = (direction === TradeDirection.Long ? (exitPrice - entryPrice) : (entryPrice - exitPrice)) * quantity * contractMultiplier;
        const pnl = grossPnl - commission;
        updates.netPnl = pnl.toFixed(2);
    } else if (lastUserEdited.current === 'pnl' && !isNaN(netPnl) && !isNaN(entryPrice) && !isNaN(quantity) && quantity > 0) {
        const grossPnl = netPnl + commission;
        const pnlPerUnit = grossPnl / (quantity * contractMultiplier);
        let newExitPrice = 0;
        if (direction === TradeDirection.Long) {
            newExitPrice = entryPrice + pnlPerUnit;
        } else {
            newExitPrice = entryPrice - pnlPerUnit;
        }
        if (!isNaN(newExitPrice) && isFinite(newExitPrice)) {
            updates.exitPrice = newExitPrice.toFixed(4);
        }
    }
    
    const pnlForRMultiple = parseFloat(updates.netPnl || formState.netPnl);

    // Calculate R-Multiple
    if (!isNaN(pnlForRMultiple) && !isNaN(riskValue) && riskValue > 0) {
         updates.rMultiple = (pnlForRMultiple / riskValue).toFixed(2);
    }
    
    if (Object.keys(updates).length > 0) {
        setFormState(prev => {
            // Avoid state update loops
            for(const key in updates) {
                if (prev[key as keyof typeof prev] === updates[key as keyof typeof updates]) {
                    delete updates[key as keyof typeof updates];
                }
            }
            return Object.keys(updates).length > 0 ? { ...prev, ...updates } : prev;
        });
    }

  }, [
    formState.entryPrice, 
    formState.stopLoss, 
    formState.takeProfit, 
    formState.exitPrice,
    formState.netPnl,
    formState.quantity, 
    formState.direction,
    formState.assetType,
    formState.ticker,
    formState.contractMultiplier,
    formState.commission,
  ]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    if (name === 'netPnl') lastUserEdited.current = 'pnl';
    if (name === 'exitPrice') lastUserEdited.current = 'exitPrice';
    setFormState(prev => ({...prev, [name]: value}));
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormState(prev => ({...prev, screenshot: reader.result as string}));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsScanning(true);
    setScanError(null);

    const reader = new FileReader();
    reader.onload = async (event) => {
        try {
            const base64WithMime = event.target?.result as string;
            if (!base64WithMime) throw new Error("Could not read file.");
            
            const base64Data = base64WithMime.split(',')[1];
            if (!base64Data) throw new Error("Could not extract image data.");

            const parsedData = await parseTradeScreenshot(base64Data, file.type);
            
            // If the AI provides a P/L, prioritize it for calculation.
            // The useEffect will then calculate the exitPrice based on this P/L.
            if (parsedData.netPnl !== undefined && parsedData.netPnl !== null) {
                lastUserEdited.current = 'pnl';
            } else {
                // Otherwise, if exitPrice is provided, let that be the source of truth for P/L calculation.
                lastUserEdited.current = 'exitPrice';
            }

            // Merge parsed data into form state
            setFormState(prev => {
                const newState = { ...prev, screenshot: base64WithMime };
                for (const [key, value] of Object.entries(parsedData)) {
                    if (value !== undefined && value !== null && key in newState) {
                        // Let specific handlers below manage screenshot
                        if (key === 'screenshot') continue;
                        (newState as any)[key] = typeof value === 'number' ? String(value) : value;
                    }
                }
                // Handle enums and dates specifically
                if (parsedData.assetType) newState.assetType = parsedData.assetType;
                if (parsedData.direction) newState.direction = parsedData.direction;
                if (parsedData.status) newState.status = parsedData.status;

                if (parsedData.entryDate) {
                    try { newState.entryDate = new Date(parsedData.entryDate).toISOString().slice(0, 16); } catch (e) { /* ignore invalid date */ }
                }
                if (parsedData.exitDate) {
                    try { newState.exitDate = new Date(parsedData.exitDate).toISOString().slice(0, 16); } catch (e) { /* ignore invalid date */ }
                }

                return newState;
            });
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "An unknown error occurred.";
            setScanError(errorMessage);
        } finally {
            setIsScanning(false);
        }
    };
    reader.onerror = () => {
        setScanError("Failed to read the file.");
        setIsScanning(false);
    };
    reader.readAsDataURL(file);
    e.target.value = ''; // Reset file input
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.ticker || !formState.entryPrice || !formState.quantity || !formState.strategy) {
      alert('Please fill in all required fields: Ticker, Quantity, Entry Price, Strategy.');
      return;
    }

    const tradeData: Omit<Trade, 'id'|'pnl'> = {
        ...formState,
        ticker: formState.ticker.toUpperCase(),
        quantity: parseFloat(formState.quantity),
        entryPrice: parseFloat(formState.entryPrice),
        exitPrice: formState.exitPrice ? parseFloat(formState.exitPrice) : undefined,
        stopLoss: formState.stopLoss ? parseFloat(formState.stopLoss) : undefined,
        takeProfit: formState.takeProfit ? parseFloat(formState.takeProfit) : undefined,
        commission: parseFloat(formState.commission),
        contractMultiplier: formState.contractMultiplier ? parseInt(formState.contractMultiplier, 10) : undefined,
        strikePrice: formState.strikePrice ? parseFloat(formState.strikePrice) : undefined,
        risk: formState.risk ? parseFloat(formState.risk) : undefined,
        rewardToRiskRatio: formState.rewardToRiskRatio ? parseFloat(formState.rewardToRiskRatio) : undefined,
        // FIX: The `netPnl` property was being passed as a string, but the `Trade` type expects a number. Parse it to a number.
        netPnl: formState.netPnl ? parseFloat(formState.netPnl) : undefined,
        rMultiple: formState.rMultiple ? parseFloat(formState.rMultiple) : undefined,
        screenshot: formState.screenshot || undefined,
    };
    onSubmitTrade(tradeData, tradeToEdit?.id);
    if (!isEditing) {
        setFormState(getInitialFormState());
        const fileInput = document.getElementById('screenshot') as HTMLInputElement;
        if (fileInput) fileInput.value = '';
    }
  };
  
  const handleListen = (fieldName: keyof ReturnType<typeof getInitialFormState>) => {
    const recognition = recognitionRef.current;
    if (!recognition) return;

    if (listeningField === fieldName) {
        // Currently listening to this field, so stop it
        recognition.stop();
        setListeningField(null);
    } else {
        // Stop any previous listening
        if (listeningField) {
            recognition.stop();
        }
        // Start listening to the new field
        setListeningField(fieldName);
        recognition.start();
    }
  };
  
  const inputClasses = "w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-accent-500";
  const labelClasses = "block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1";
  
  const renderInput = (name: keyof ReturnType<typeof getInitialFormState>, label: string, type: string = "text", required: boolean = false, otherProps: any = {}, readOnly: boolean = false) => (
    <div>
      <label htmlFor={name} className={labelClasses}>{label}{readOnly && <span className="text-xs text-gray-400 ml-1">(auto)</span>}</label>
      <input id={name} name={name} type={type} value={formState[name] as string} onChange={handleChange} className={`${inputClasses} ${readOnly ? 'bg-gray-200 dark:bg-gray-800 cursor-not-allowed' : ''}`} required={required} readOnly={readOnly} {...otherProps} />
    </div>
  );

  const renderTextAreaWithSpeech = (name: keyof ReturnType<typeof getInitialFormState>, label: string, rows: number) => {
    const isListening = listeningField === name;
    const isSupported = !!recognitionRef.current;

    return (
      <div>
        <label htmlFor={name} className={labelClasses}>{label}</label>
        <div className="relative">
          <textarea
            id={name}
            name={name}
            value={formState[name] as string}
            onChange={handleChange}
            className={`${inputClasses} pr-10`}
            rows={rows}
          />
          {isSupported && (
            <button
              type="button"
              onClick={() => handleListen(name)}
              className={`absolute inset-y-0 right-0 flex items-center pr-3 focus:outline-none ${isListening ? 'text-red-500' : 'text-gray-400 hover:text-accent-500'}`}
              aria-label={`Record ${label}`}
            >
              <svg className={`h-5 w-5 ${isListening ? 'animate-pulse' : ''}`} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  };


  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md h-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
            {!isEditing && (
                <button
                    type="button"
                    onClick={onCancelEdit}
                    className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 sm:hidden"
                    aria-label="Go back"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                    </svg>
                </button>
            )}
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{isEditing ? 'Edit Trade' : 'Log New Trade'}</h2>
        </div>
        {!isEditing && (
            <div>
                 <input
                    type="file"
                    ref={aiScanInputRef}
                    onChange={handleAiScan}
                    accept="image/*"
                    className="hidden"
                    aria-hidden="true"
                />
                <button
                    type="button"
                    onClick={() => aiScanInputRef.current?.click()}
                    disabled={isScanning || !hasApiKey}
                    className="bg-accent-100 dark:bg-accent-900/50 text-accent-700 dark:text-accent-300 font-bold py-2 px-4 rounded-md transition duration-300 flex items-center justify-center gap-2 text-sm hover:bg-accent-200 dark:hover:bg-accent-900/80 disabled:opacity-50 disabled:cursor-not-allowed"
                    title={!hasApiKey ? "API Key must be configured to use AI features." : "Scan trade details from a screenshot"}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 ${isScanning ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                    {isScanning ? 'Scanning...' : 'AI Fill from Image'}
                </button>
            </div>
        )}
      </div>
      {scanError && <p className="text-sm text-red-500 text-center mb-4">{scanError}</p>}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Fieldset title="Trade Vitals">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="assetType" className={labelClasses}>Asset Type</label>
                    <select id="assetType" name="assetType" value={formState.assetType} onChange={handleChange} className={inputClasses}>
                        {Object.values(AssetType).map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="ticker" className={labelClasses}>Ticker Symbol *</label>
                    <input id="ticker" name="ticker" type="text" value={formState.ticker} onChange={handleChange} className={inputClasses} placeholder="e.g., AAPL" required list="symbols-datalist" />
                    <datalist id="symbols-datalist">
                        {symbols.map(s => <option key={s} value={s} />)}
                    </datalist>
                </div>
                <div>
                    <label className={labelClasses}>Direction</label>
                    <div className="flex space-x-2">
                        <button type="button" onClick={() => setFormState(p => ({...p, direction: TradeDirection.Long}))} className={`flex-1 py-2 rounded-md transition-colors ${formState.direction === TradeDirection.Long ? 'bg-green-600 text-white' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200'}`}>Long</button>
                        <button type="button" onClick={() => setFormState(p => ({...p, direction: TradeDirection.Short}))} className={`flex-1 py-2 rounded-md transition-colors ${formState.direction === TradeDirection.Short ? 'bg-red-600 text-white' : 'bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200'}`}>Short</button>
                    </div>
                </div>
                <div>
                    <label htmlFor="status" className={labelClasses}>Status</label>
                    <select id="status" name="status" value={formState.status} onChange={handleChange} className={inputClasses}>
                        {Object.values(TradeStatus).filter(v => v !== TradeStatus.Win && v !== TradeStatus.Loss).map(v => <option key={v} value={v}>{v}</option>)}
                    </select>
                </div>
                 {renderInput('quantity', 'Quantity *', 'number', true, { min: '0', step: 'any' })}
                 {renderInput('instrumentClass', 'Instrument Class', 'text', false, {placeholder: 'e.g. Common Stock'})}
            </div>
        </Fieldset>
        <Fieldset title="Timeline">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {renderInput('entryDate', 'Entry Date & Time', 'datetime-local', true)}
                {renderInput('exitDate', 'Exit Date & Time', 'datetime-local')}
            </div>
        </Fieldset>
        <Fieldset title="Pricing">
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {renderInput('entryPrice', 'Entry Price *', 'number', true, {step: 'any', placeholder: '150.25'})}
                {renderInput('exitPrice', 'Exit Price', 'number', false, {step: 'any', placeholder: '152.50'})}
                {renderInput('stopLoss', 'Stop-Loss', 'number', false, {step: 'any', placeholder: '149.00'})}
                {renderInput('takeProfit', 'Take Profit', 'number', false, {step: 'any', placeholder: '155.00'})}
             </div>
        </Fieldset>
        
        {(formState.assetType === AssetType.Option || formState.assetType === AssetType.Future) && (
            <Fieldset title="Derivatives Details">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {renderInput('strikePrice', 'Strike Price', 'number', false, {step: 'any'})}
                    {renderInput('expirationDate', 'Expiration Date', 'date')}
                    {renderInput('contractMultiplier', 'Contract Multiplier', 'number')}
                </div>
            </Fieldset>
        )}
        
        <Fieldset title="Costs & Risk">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {renderInput('commission', 'Commissions/Fees', 'number', false, {step: 'any'})}
                {renderInput('risk', 'Risk per Trade ($)', 'number', false, {step: '0.01'}, true)}
                {renderInput('rewardToRiskRatio', 'Reward:Risk Ratio', 'number', false, {step: '0.1'}, true)}
            </div>
        </Fieldset>
        
        <Fieldset title="Profit / Loss">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 {renderInput('netPnl', 'Net P/L ($)', 'number', false, {step: '0.01', placeholder: '225.00'})}
                 {renderInput('rMultiple', 'R-Multiple', 'number', false, {step: '0.1'}, true)}
            </div>
        </Fieldset>

        <Fieldset title="Qualitative Analysis">
            <div>
              <label htmlFor="strategy" className={labelClasses}>Strategy *</label>
              <select id="strategy" name="strategy" value={formState.strategy} onChange={handleChange} className={inputClasses} required>
                 <option value="" disabled>Select a strategy</option>
                {strategies.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            {renderInput('tradeSetup', 'Trade Setup', 'text', false, {placeholder: 'e.g., Bull flag break'})}
            {renderTextAreaWithSpeech('entryReason', 'Entry Reason', 2)}
            {renderTextAreaWithSpeech('exitReason', 'Exit Reason', 2)}
            {renderTextAreaWithSpeech('planVsActual', 'Plan vs Actual', 3)}
            {renderTextAreaWithSpeech('notes', 'Notes / Commentary', 3)}
            {renderInput('tags', 'Tags (comma-separated)', 'text', false, {placeholder: 'e.g., FOMC, Earnings, High-Volume'})}
        </Fieldset>
        
        <Fieldset title="Attachment">
             <div>
                <label htmlFor="screenshot" className={labelClasses}>Trade Screenshot</label>
                <input id="screenshot" type="file" accept="image/*" onChange={handleScreenshotChange} className={`text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-accent-50 file:text-accent-700 hover:file:bg-accent-100 ${inputClasses}`} />
            </div>
             {formState.screenshot && (
              <div className="relative mt-4">
                <img src={formState.screenshot} alt="Trade screenshot preview" className="rounded-md max-h-40 w-auto mx-auto" />
                <button type="button" onClick={() => { setFormState(p => ({...p, screenshot: null})); const fileInput = document.getElementById('screenshot') as HTMLInputElement; if (fileInput) fileInput.value = ''; }} className="absolute top-1 right-1 bg-gray-800 bg-opacity-50 text-white rounded-full w-6 h-6 flex items-center justify-center font-bold hover:bg-opacity-75">&times;</button>
              </div>
            )}
        </Fieldset>
        <div className="flex gap-4">
            {isEditing && (
                <button type="button" onClick={onCancelEdit} className="w-full bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 font-bold py-3 px-4 rounded-md transition duration-300">
                    Cancel
                </button>
            )}
            <button type="submit" className="w-full bg-accent-600 hover:bg-accent-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-accent-500">
              {isEditing ? 'Update Trade' : 'Add Trade'}
            </button>
        </div>
      </form>
    </div>
  );
};

export default TradeEntryForm;