import React, { useState } from 'react';
import { DailySummary } from '../types';

interface CalendarViewProps {
  dailySummaries: { [key: string]: DailySummary };
  onDayClick: (date: string) => void;
  isFullScreen?: boolean;
  onToggleFullScreen: () => void;
  isBlurred?: boolean;
  timeZone?: string;
}

const CalendarView: React.FC<CalendarViewProps> = ({ dailySummaries, onDayClick, isFullScreen = false, onToggleFullScreen, isBlurred = false, timeZone }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Weekly P/L'];
  
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDate = new Date(startOfMonth);
  startDate.setDate(startDate.getDate() - startOfMonth.getDay());
  
  const endDate = new Date(endOfMonth);
  endDate.setDate(endDate.getDate() + (6 - endOfMonth.getDay()));

  const calendarDays = [];
  let date = new Date(startDate);

  while (date <= endDate) {
    calendarDays.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }

  const weeks: Date[][] = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
      weeks.push(calendarDays.slice(i, i + 7));
  }
  
  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };
  
  return (
    <div className={`bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md ${isFullScreen ? 'h-full flex flex-col' : ''}`}>
      <div className="flex justify-between items-center mb-4">
        <button onClick={() => changeMonth(-1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600">&lt;</button>
        <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
          {currentDate.toLocaleString('default', { month: 'long', year: 'numeric', timeZone })}
        </h3>
        <div className="flex items-center gap-2">
            <button onClick={() => changeMonth(1)} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded hover:bg-gray-300 dark:hover:bg-gray-600">&gt;</button>
            <button onClick={onToggleFullScreen} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" aria-label={isFullScreen ? 'Exit full screen' : 'Enter full screen'}>
                {isFullScreen ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 3h6v6m0 0l-7 7M9 21H3v-6m0 0l7-7" /></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4h4m12 4V4h-4M4 16v4h4m12-4v4h-4" /></svg>
                )}
            </button>
        </div>
      </div>
      <div className={`grid grid-cols-8 gap-1 text-center ${isFullScreen ? 'flex-grow' : ''}`}>
        {daysOfWeek.map(day => (
          <div key={day} className="font-semibold text-gray-500 dark:text-gray-400 text-[10px] sm:text-xs md:text-sm py-2">{day}</div>
        ))}
        {weeks.map((week, weekIndex) => {
           const weeklyPnl = week.reduce((total, day) => {
              const dateKey = day.toISOString().split('T')[0];
              const summary = dailySummaries[dateKey];
              return total + (summary ? summary.pnl : 0);
           }, 0);
           const hasTradesThisWeek = weeklyPnl !== 0 || week.some(day => dailySummaries[day.toISOString().split('T')[0]]);

           return (
              <React.Fragment key={weekIndex}>
                {week.map((day, dayIndex) => {
                  const dateKey = day.toISOString().split('T')[0];
                  const summary = dailySummaries[dateKey];
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                  const isToday = day.toDateString() === new Date().toDateString();

                  const pnl = summary ? summary.pnl : 0;
                  let bgColor = 'bg-gray-50 dark:bg-gray-700/50';
                  let textColor = 'text-gray-800 dark:text-gray-200';
                  const isClickable = !!summary;

                  if (summary) {
                    if (pnl > 0) {
                        bgColor = 'bg-green-100 dark:bg-green-900/50 hover:bg-green-200 dark:hover:bg-green-900/80';
                        textColor = 'text-green-800 dark:text-green-300';
                    } else if (pnl < 0) {
                        bgColor = 'bg-red-100 dark:bg-red-900/50 hover:bg-red-200 dark:hover:bg-red-900/80';
                        textColor = 'text-red-800 dark:text-red-300';
                    }
                  }
                  
                  return (
                    <div
                      key={dayIndex}
                      onClick={() => isClickable && onDayClick(dateKey)}
                      className={`rounded-lg p-1 sm:p-2 md:p-3 flex flex-col justify-start items-start text-left transition-all duration-200 ${isFullScreen ? 'h-full border-2' : 'h-24 sm:h-28 md:h-32 lg:h-36 border'} ${!isCurrentMonth ? 'text-gray-400 dark:text-gray-500' : ''} ${isToday ? 'border-2 border-accent-500' : 'border-gray-200 dark:border-gray-700'} ${isClickable ? 'cursor-pointer' : ''} ${bgColor}`}
                    >
                      <span className={`font-bold text-sm sm:text-base md:text-lg ${isToday ? 'text-accent-600 dark:text-accent-400' : isCurrentMonth ? 'text-gray-700 dark:text-gray-300' : 'text-gray-400 dark:text-gray-600'}`}>{day.getDate()}</span>
                      {summary && (
                        <div className={`mt-1 sm:mt-2 w-full ${textColor}`}>
                          <p className={`font-bold text-sm sm:text-base md:text-lg lg:text-xl break-words transition-all ${isBlurred ? 'blur-md' : ''}`}>
                            {pnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                          </p>
                          <p className="text-[10px] sm:text-xs font-normal opacity-80 mt-1">{summary.tradeCount} trade{summary.tradeCount > 1 ? 's' : ''}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
                {/* Weekly PNL Cell */}
                 <div className={`rounded-lg p-1 sm:p-2 md:p-3 flex flex-col justify-center items-center text-center transition-all duration-200 border ${isFullScreen ? 'h-full border-2' : 'h-24 sm:h-28 md:h-32 lg:h-36'} ${!hasTradesThisWeek ? 'border-gray-200 dark:border-gray-700' : (weeklyPnl > 0 ? 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800')}`}>
                    {hasTradesThisWeek && (
                        <>
                            <p className={`font-bold text-sm sm:text-base md:text-lg lg:text-xl transition-all ${isBlurred ? 'blur-md' : ''} ${weeklyPnl > 0 ? 'text-green-600 dark:text-green-400' : (weeklyPnl < 0 ? 'text-red-600 dark:text-red-400' : 'text-gray-600 dark:text-gray-400')}`}>
                                {weeklyPnl.toLocaleString('en-US', { style: 'currency', currency: 'USD' })}
                            </p>
                        </>
                    )}
                </div>
              </React.Fragment>
           )
        })}
      </div>
    </div>
  );
};

export default CalendarView;
