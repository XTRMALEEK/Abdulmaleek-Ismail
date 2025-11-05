import React from 'react';
import Calculators from '../components/ForexCalculator';

interface CalculatorPageProps {
    accountSize: number;
}

const CalculatorPage: React.FC<CalculatorPageProps> = ({ accountSize }) => {
    return (
        <div className="animate-fade-in max-w-7xl mx-auto p-4 sm:p-0">
            <Calculators initialAccountBalance={accountSize} />
        </div>
    );
};

export default CalculatorPage;
