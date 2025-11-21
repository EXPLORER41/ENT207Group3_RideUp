import React from "react";
import { TrendingUp, Award, Target } from "lucide-react";

export default function RideStats({ rides }) {
  const thisMonth = rides.filter(r => {
    const rideDate = new Date(r.ride_date);
    const now = new Date();
    return rideDate.getMonth() === now.getMonth() && rideDate.getFullYear() === now.getFullYear();
  });

  const monthlyDistance = thisMonth.reduce((sum, r) => sum + (r.distance || 0), 0);
  const longestRide = Math.max(...rides.map(r => r.distance || 0), 0);
  const avgDistance = rides.length > 0 
    ? rides.reduce((sum, r) => sum + (r.distance || 0), 0) / rides.length 
    : 0;

  return (
    <div className="grid md:grid-cols-3 gap-4 mb-8">
      <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-sm text-gray-500">This Month</p>
            <p className="text-2xl font-bold text-gray-900">{monthlyDistance.toFixed(1)} km</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
            <Award className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Longest Ride</p>
            <p className="text-2xl font-bold text-gray-900">{longestRide.toFixed(1)} km</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-5 shadow-md border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
            <Target className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-sm text-gray-500">Avg Distance</p>
            <p className="text-2xl font-bold text-gray-900">{avgDistance.toFixed(1)} km</p>
          </div>
        </div>
      </div>
    </div>
  );
}