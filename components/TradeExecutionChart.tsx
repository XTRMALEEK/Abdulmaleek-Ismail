import React from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ReferenceLine, Label } from 'recharts';
import { Trade, TradeDirection } from '../types';

interface TradeExecutionChartProps {
  trade: Trade;
  theme: 'light' | 'dark';
  timeZone?: string;
}

// A custom shape for the entry/exit markers
const CustomDot = (props: any) => {
    const { cx, cy, payload, tradeDirection } = props;

    // Define colors based on direction
    const longColor = '#22c55e'; // green-500
    const shortColor = '#ef4444'; // red-500
    const exitColor = '#6b7280'; // gray-500
    const size = 6;

    if (payload.name === 'Entry') {
        const color = tradeDirection === TradeDirection.Long ? longColor : shortColor;
        if (tradeDirection === TradeDirection.Long) {
            // Upward triangle for Long entry
            return <path d={`M ${cx} ${cy - size} L ${cx - size} ${cy + size} L ${cx + size} ${cy + size} Z`} fill={color} />;
        } else {
            // Downward triangle for Short entry
            return <path d={`M ${cx} ${cy + size} L ${cx - size} ${cy - size} L ${cx + size} ${cy - size} Z`} fill={color} />;
        }
    }

    if (payload.name === 'Exit') {
        // Simple circle for Exit
        return <circle cx={cx} cy={cy} r={5} fill={exitColor} />;
    }

    return null;
};

const CustomLegend = ({ theme }: { theme: 'light' | 'dark'}) => {
    const legendColor = theme === 'dark' ? '#f3f4f6' : '#374151';
    const longColor = '#22c55e';
    const shortColor = '#ef4444';
    const exitColor = '#6b7280';
    
    const legendItemStyle: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', color: legendColor, paddingBottom: '20px' }}>
            <div style={legendItemStyle}>
                <svg width="12" height="12" viewBox="0 0 12 12">
                    <path d="M 6 2 L 2 10 L 10 10 Z" fill={longColor} />
                </svg>
                <span>Long Entry</span>
            </div>
            <div style={legendItemStyle}>
                <svg width="12" height="12" viewBox="0 0 12 12">
                    <path d="M 6 10 L 2 2 L 10 2 Z" fill={shortColor} />
                </svg>
                <span>Short Entry</span>
            </div>
             <div style={legendItemStyle}>
                <svg width="12" height="12" viewBox="0 0 12 12">
                    <circle cx="6" cy="6" r="4" fill={exitColor} />
                </svg>
                <span>Exit</span>
            </div>
        </div>
    );
};


const TradeExecutionChart: React.FC<TradeExecutionChartProps> = ({ trade, theme, timeZone }) => {
  const { entryPrice, exitPrice, entryDate, exitDate, stopLoss, takeProfit, direction, quantity } = trade;

  if (!exitPrice || !exitDate) {
    return <div className="text-center text-gray-500 py-4">Trade is still open. Chart not available.</div>;
  }
  
  const pnl = (direction === TradeDirection.Long ? exitPrice - entryPrice : entryPrice - exitPrice) * (quantity || 1);
  const isWin = pnl >= 0;

  const chartData = [
    { name: 'Entry', time: new Date(entryDate).getTime(), price: entryPrice },
    { name: 'Exit', time: new Date(exitDate).getTime(), price: exitPrice },
  ];
  
  // Determine the Y-axis domain to fit all lines
  const prices = [entryPrice, exitPrice];
  if (stopLoss) prices.push(stopLoss);
  if (takeProfit) prices.push(takeProfit);
  const yMin = Math.min(...prices);
  const yMax = Math.max(...prices);
  const yPadding = (yMax - yMin) * 0.2; // 20% padding

  // Recharts doesn't handle date strings well for domain, so we use timestamps
  const xDomain: [number, number] = [chartData[0].time, chartData[1].time];

  const axisColor = theme === 'dark' ? '#9ca3af' : '#6b7280';
  const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb';
  const tooltipStyle = theme === 'dark' ? { backgroundColor: '#1f2937', border: `1px solid ${gridColor}`, color: '#f3f4f6' } : { backgroundColor: '#ffffff', border: `1px solid ${gridColor}` };

  return (
    <div className="pr-4">
        <ResponsiveContainer width="100%" height={300}>
            <LineChart
                data={chartData}
                margin={{ top: 5, right: 30, left: 0, bottom: 20 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis
                    dataKey="time"
                    type="number"
                    domain={xDomain}
                    tickCount={Math.max(2, Math.min(chartData.length, 7))}
                    tickFormatter={(unixTime) => new Date(unixTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', timeZone })}
                    stroke={axisColor}
                >
                    <Label value="Time" position="insideBottom" offset={-10} fill={axisColor} />
                </XAxis>
                <YAxis
                    type="number"
                    domain={[yMin - yPadding, yMax + yPadding]}
                    stroke={axisColor}
                    width={80}
                    tickFormatter={(price) => price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 5})}
                >
                     <Label value="Price" angle={-90} position="insideLeft" fill={axisColor} style={{ textAnchor: 'middle' }} />
                </YAxis>
                <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(label) => new Date(label).toLocaleString(undefined, { timeZone })}
                    formatter={(value: number) => [value.toFixed(4), 'Price']}
                />
                <Legend verticalAlign="top" content={<CustomLegend theme={theme} />} />

                {/* SL, TP, and Entry Lines */}
                {stopLoss && (
                    <ReferenceLine y={stopLoss} stroke="#ef4444" strokeDasharray="4 4">
                        <Label value={`SL: ${stopLoss.toFixed(2)}`} position="right" fill="#ef4444" fontSize={12} />
                    </ReferenceLine>
                )}
                {takeProfit && (
                    <ReferenceLine y={takeProfit} stroke="#22c55e" strokeDasharray="4 4">
                        <Label value={`TP: ${takeProfit.toFixed(2)}`} position="right" fill="#22c55e" fontSize={12} />
                    </ReferenceLine>
                )}
                <ReferenceLine y={entryPrice} stroke={axisColor} strokeDasharray="2 2">
                     <Label value={`Entry: ${entryPrice.toFixed(2)}`} position="right" fill={axisColor} fontSize={12} />
                </ReferenceLine>

                {/* Trade Path Line */}
                <Line
                    type="linear"
                    dataKey="price"
                    stroke={isWin ? "#22c55e" : "#ef4444"} // green-500, red-500
                    strokeWidth={2}
                    dot={<CustomDot tradeDirection={direction} />}
                    activeDot={false}
                    name="Trade Path"
                />
            </LineChart>
        </ResponsiveContainer>
    </div>
  );
};

export default TradeExecutionChart;