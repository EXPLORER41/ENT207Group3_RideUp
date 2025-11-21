
import React from "react";
import { motion } from "framer-motion";
import { TrendingUp, Clock, Zap, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function RideCard({ ride, index }) {
  const difficultyColors = {
    easy: "from-green-500 to-emerald-600",
    moderate: "from-yellow-500 to-orange-600",
    challenging: "from-purple-500 to-indigo-600", // Changed as per the outline
    extreme: "from-red-500 to-pink-600"
  };

  const formatRideDate = (dateString) => {
    if (!dateString) return "No date";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "No date";
      return format(date, 'MMM d, yyyy');
    } catch (error) {
      return "No date";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-white rounded-3xl p-6 shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100"
    >
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900 mb-1">{ride.title}</h3>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            {formatRideDate(ride.ride_date)}
          </p>
        </div>
        {ride.difficulty && (
          <span className={`px-3 py-1 bg-gradient-to-r ${difficultyColors[ride.difficulty]} text-white text-xs font-medium rounded-full shadow-lg`}>
            {ride.difficulty}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            <span className="text-xs text-blue-600 font-medium">Distance</span>
          </div>
          <p className="text-2xl font-bold text-blue-900">{ride.distance?.toFixed(1) || 0}</p>
          <p className="text-xs text-blue-600">km</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-4 h-4 text-purple-600" />
            <span className="text-xs text-purple-600 font-medium">Duration</span>
          </div>
          <p className="text-2xl font-bold text-purple-900">{ride.duration || 0}</p>
          <p className="text-xs text-purple-600">min</p>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-orange-600" />
            <span className="text-xs text-orange-600 font-medium">Avg Speed</span>
          </div>
          <p className="text-2xl font-bold text-orange-900">{ride.avg_speed?.toFixed(1) || 0}</p>
          <p className="text-xs text-orange-600">km/h</p>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-red-600" />
            <span className="text-xs text-red-600 font-medium">Calories</span>
          </div>
          <p className="text-2xl font-bold text-red-900">{ride.calories?.toFixed(0) || 0}</p>
          <p className="text-xs text-red-600">kcal</p>
        </div>
      </div>
    </motion.div>
  );
}