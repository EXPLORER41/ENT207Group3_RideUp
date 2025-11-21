import React from "react";
import { format, subDays, startOfDay, endOfDay } from "date-fns";
import { Check } from "lucide-react";

export default function ActivityChart({ rides }) {
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const date = subDays(new Date(), 6 - i);
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);
    
    const dayRides = rides.filter(r => {
      const rideDate = new Date(r.ride_date);
      return rideDate >= dayStart && rideDate <= dayEnd;
    });
    
    const distance = dayRides.reduce((sum, r) => sum + (r.distance || 0), 0);
    
    return {
      date: format(date, 'EEE'),
      distance,
      hasActivity: distance >= 0.1
    };
  });

  const totalWeekDistance = last7Days.reduce((sum, d) => sum + d.distance, 0);

  const getBarHeight = (distance) => {
    if (distance < 0.1) return 0;
    if (distance >= 10) return 100;
    return distance * 10;
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100">
      <h2 className="text-xl font-bold text-gray-900 mb-6">Last 7 Days Activity</h2>
      <div className="flex items-end justify-between gap-2 h-48 px-2">
        {last7Days.map((day, i) => {
          const barHeight = getBarHeight(day.distance);
          const showCheckmark = day.distance >= 10;
          const hasActivity = day.distance >= 0.1;
          
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-3">
              <div className="w-full relative h-full flex flex-col justify-end">
                {hasActivity ? (
                  <div className="relative">
                    <div
                      className="w-full bg-gradient-to-t from-purple-500 to-purple-400 rounded"
                      style={{ height: `${(barHeight / 100) * 192}px` }}
                    />
                    {showCheckmark && (
                      <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-[14px] h-[14px] bg-green-500 rounded-full flex items-center justify-center shadow-sm">
                        <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                      </div>
                    )}
                  </div>
                ) : (
                  <div
                    className="w-full border-2 border-gray-300 rounded"
                    style={{ height: '8px' }}
                  />
                )}
              </div>
              <span className="text-[12pt] text-gray-500 font-normal">{day.date}</span>
            </div>
          );
        })}
      </div>
      <div className="mt-6 text-center">
        <p className="text-[14pt] text-gray-500 font-normal">
          Total this week: <span className="font-semibold text-gray-900">
            {totalWeekDistance.toFixed(1)} km
          </span>
        </p>
      </div>
    </div>
  );
}