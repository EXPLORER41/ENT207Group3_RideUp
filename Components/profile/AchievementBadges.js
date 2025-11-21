import React from "react";
import { motion } from "framer-motion";
import { Award, Trophy, Star, Zap } from "lucide-react";

export default function AchievementBadges({ totalDistance, totalRides }) {
  const badges = [
    {
      icon: Award,
      title: "First Ride",
      description: "Completed your first ride",
      earned: totalRides >= 1,
      color: "from-blue-500 to-blue-600"
    },
    {
      icon: Trophy,
      title: "Century Club",
      description: "Rode 100+ kilometers",
      earned: totalDistance >= 100,
      color: "from-yellow-500 to-orange-600"
    },
    {
      icon: Star,
      title: "Dedicated Rider",
      description: "Completed 10+ rides",
      earned: totalRides >= 10,
      color: "from-purple-500 to-pink-600"
    },
    {
      icon: Zap,
      title: "Distance Master",
      description: "Rode 500+ kilometers",
      earned: totalDistance >= 500,
      color: "from-emerald-500 to-teal-600"
    }
  ];

  return (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Achievements</h2>
      <div className="grid md:grid-cols-4 gap-4">
        {badges.map((badge, index) => {
          const Icon = badge.icon;
          return (
            <motion.div
              key={badge.title}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className={`bg-white rounded-3xl p-6 shadow-lg border ${
                badge.earned ? "border-gray-100" : "border-gray-200 opacity-50"
              }`}
            >
              <div className={`w-16 h-16 mx-auto mb-4 bg-gradient-to-br ${badge.color} rounded-2xl flex items-center justify-center shadow-lg ${
                badge.earned ? "shadow-orange-500/30" : ""
              }`}>
                <Icon className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-center font-bold text-gray-900 mb-1">{badge.title}</h3>
              <p className="text-center text-xs text-gray-500">{badge.description}</p>
              {badge.earned && (
                <div className="text-center mt-3">
                  <span className="text-xs font-medium text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    Unlocked!
                  </span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}