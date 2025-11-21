import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Award, Clock, TrendingUp, Zap, ChevronRight, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import confetti from "canvas-confetti";

const getWeekBounds = () => {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const daysFromMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
  
  const monday = new Date(now);
  monday.setDate(now.getDate() - daysFromMonday);
  monday.setHours(0, 0, 0, 0);
  
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  
  return { monday, sunday };
};

const getTimeUntilReset = () => {
  const now = new Date();
  const { sunday } = getWeekBounds();
  const diff = sunday.getTime() - now.getTime();
  
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  
  return { days, hours, minutes, total: diff };
};

export default function WeeklyLeaderboard() {
  const [timeUntilReset, setTimeUntilReset] = useState(getTimeUntilReset());
  const [hasShownConfetti, setHasShownConfetti] = useState(false);
  const [showPrizesModal, setShowPrizesModal] = useState(false);

  const { data: currentUser } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: allUsers } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const { data: rides } = useQuery({
    queryKey: ['all-rides'],
    queryFn: () => base44.entities.Ride.list('-ride_date'),
    initialData: [],
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeUntilReset(getTimeUntilReset());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const { monday, sunday } = getWeekBounds();

  const weeklyRides = rides.filter(ride => {
    const rideDate = new Date(ride.ride_date);
    return rideDate >= monday && rideDate <= sunday;
  });

  const leaderboardData = allUsers.map(user => {
    const userRides = weeklyRides.filter(ride => ride.created_by === user.email);
    const totalDistance = userRides.reduce((sum, ride) => sum + (ride.distance || 0), 0);
    return {
      user,
      totalDistance,
      ridesCount: userRides.length
    };
  }).filter(entry => entry.totalDistance > 0)
    .sort((a, b) => b.totalDistance - a.totalDistance)
    .slice(0, 10);

  const userRank = leaderboardData.findIndex(entry => entry.user.email === currentUser?.email) + 1;
  const userEntry = leaderboardData.find(entry => entry.user.email === currentUser?.email);

  // Trigger confetti for top 3
  useEffect(() => {
    if (!hasShownConfetti && userRank > 0 && userRank <= 3) {
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#8b5cf6', '#ec4899', '#f59e0b']
        });
        setHasShownConfetti(true);
      }, 500);
    }
  }, [userRank, hasShownConfetti]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/30 to-blue-50/40">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-[28pt] font-semibold text-gray-900 mb-3">Weekly Leaderboard</h1>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Clock className="w-4 h-4" />
          <span className="font-normal">Resets in {timeUntilReset.days}d {timeUntilReset.hours}h {timeUntilReset.minutes}m</span>
          <span className="text-xs text-green-500 ml-2">• Updated just now</span>
        </div>
      </motion.div>

      {/* Weekly Prizes Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        onClick={() => setShowPrizesModal(true)}
        className="mb-6 cursor-pointer"
      >
        <div className="bg-gradient-to-r from-purple-100 via-purple-50 to-blue-50 rounded-2xl px-5 py-4 shadow-md border border-purple-200/50 flex items-center justify-between hover:shadow-lg transition-shadow">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xl">
              <span>🥇</span>
              <span>🥈</span>
              <span>🥉</span>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-900">Weekly Prizes</p>
              <p className="text-xs text-gray-500">Tap for details</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-purple-600" />
        </div>
      </motion.div>

      {/* User Position Card - Sticky */}
      {userEntry && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileTap={{ scale: 0.98 }}
          className="sticky top-4 z-30 mb-8"
        >
          <div className={`rounded-3xl p-5 shadow-lg border ${
            userRank === 1 
              ? 'bg-gradient-to-r from-purple-100 via-purple-50 to-blue-50 border-purple-100/50' 
              : 'bg-gradient-to-r from-purple-100 via-purple-50 to-blue-50 border-purple-100/50'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-5">
                <div className="relative">
                  {userEntry.user.avatar_url ? (
                    <img
                      src={userEntry.user.avatar_url}
                      alt={userEntry.user.full_name}
                      className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md"
                    />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                      <span className="text-lg font-semibold text-white">
                        {userEntry.user.full_name?.charAt(0) || 'U'}
                      </span>
                    </div>
                  )}
                  {userRank <= 3 && (
                    <motion.div
                      animate={{ scale: [1, 1.15, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-md"
                    >
                      <Trophy className="w-3 h-3 text-yellow-900" />
                    </motion.div>
                  )}
                </div>
                <div>
                  <p className="text-xs font-normal text-gray-500 mb-1">Your Rank</p>
                  <p className="text-2xl font-semibold text-gray-900">#{userRank}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-normal text-gray-500 mb-1">This Week</p>
                <p className="text-[32pt] font-semibold text-gray-900">{userEntry.totalDistance.toFixed(1)}</p>
                <p className="text-xs font-normal text-gray-400">{userEntry.ridesCount} rides</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Top 3 Podium - Unified Horizontal Cards */}
      {leaderboardData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-10 space-y-3"
        >
          {/* 1st Place - Gold */}
          {leaderboardData[0] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              whileTap={{ scale: 1.02 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-yellow-50 via-amber-50 to-yellow-100 rounded-3xl p-6 shadow-lg border border-yellow-200/50 relative overflow-hidden">
                <motion.div
                  animate={{ scale: [1, 1.05, 1], opacity: [0.1, 0.2, 0.1] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute inset-0 bg-gradient-to-br from-yellow-200/20 to-transparent"
                />
                <div className="relative z-10 flex items-center gap-3">
                  {/* Left: Avatar with Medal */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-12 h-12">
                      {leaderboardData[0].user.avatar_url ? (
                        <img src={leaderboardData[0].user.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md" />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-amber-500 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                          <span className="text-lg font-semibold text-white">{leaderboardData[0].user.full_name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div className="absolute -top-1 -right-1 text-xl">🥇</div>
                    </div>
                    <p className="text-[18pt] font-medium text-gray-900 text-center">{leaderboardData[0].user.full_name}</p>
                  </div>

                  {/* Center: Distance */}
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <p className="text-[36pt] font-bold text-gray-900 leading-none">{leaderboardData[0].totalDistance.toFixed(1)}</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50 mt-1">km</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50">{leaderboardData[0].ridesCount} rides</p>
                  </div>


                </div>
              </div>
            </motion.div>
          )}

          {/* 2nd Place - Silver */}
          {leaderboardData[1] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              whileTap={{ scale: 1.02 }}
            >
              <div className="bg-gradient-to-br from-gray-50 via-slate-50 to-gray-100 rounded-3xl p-6 shadow-lg border border-gray-200/50">
                <div className="flex items-center gap-3">
                  {/* Left: Avatar with Medal */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-12 h-12">
                      {leaderboardData[1].user.avatar_url ? (
                        <img src={leaderboardData[1].user.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md" />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                          <span className="text-lg font-semibold text-white">{leaderboardData[1].user.full_name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div className="absolute -top-1 -right-1 text-xl">🥈</div>
                    </div>
                    <p className="text-[18pt] font-medium text-gray-900 text-center">{leaderboardData[1].user.full_name}</p>
                  </div>

                  {/* Center: Distance */}
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <p className="text-[36pt] font-bold text-gray-900 leading-none">{leaderboardData[1].totalDistance.toFixed(1)}</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50 mt-1">km</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50">{leaderboardData[1].ridesCount} rides</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 3rd Place - Bronze */}
          {leaderboardData[2] && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              whileTap={{ scale: 1.02 }}
            >
              <div className="bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 rounded-3xl p-6 shadow-lg border border-orange-200/50">
                <div className="flex items-center gap-3">
                  {/* Left: Avatar with Medal */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="relative w-12 h-12">
                      {leaderboardData[2].user.avatar_url ? (
                        <img src={leaderboardData[2].user.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md" />
                      ) : (
                        <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-500 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                          <span className="text-lg font-semibold text-white">{leaderboardData[2].user.full_name?.charAt(0) || 'U'}</span>
                        </div>
                      )}
                      <div className="absolute -top-1 -right-1 text-xl">🥉</div>
                    </div>
                    <p className="text-[18pt] font-medium text-gray-900 text-center">{leaderboardData[2].user.full_name}</p>
                  </div>

                  {/* Center: Distance */}
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <p className="text-[36pt] font-bold text-gray-900 leading-none">{leaderboardData[2].totalDistance.toFixed(1)}</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50 mt-1">km</p>
                    <p className="text-[12pt] font-normal text-gray-500 opacity-50">{leaderboardData[2].ridesCount} rides</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </motion.div>
      )}

      {/* Ranks 4-10 */}
      {leaderboardData.length > 3 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-5">Top Riders</h3>
          <div className="space-y-4">
            {leaderboardData.slice(3, 10).map((entry, index) => (
              <motion.div
                key={entry.user.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + index * 0.05 }}
                whileTap={{ scale: 0.98, y: 1 }}
                whileHover={{ y: -2, boxShadow: "0 8px 16px -4px rgba(139, 92, 246, 0.15)" }}
                className="bg-white rounded-3xl p-5 shadow-md border border-gray-100/50 flex items-center justify-between"
              >
                <div className="flex items-center gap-5">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-50 to-blue-50 rounded-full flex items-center justify-center font-semibold text-purple-600 text-sm border border-purple-100">
                    #{index + 4}
                  </div>
                  {entry.user.avatar_url ? (
                    <img src={entry.user.avatar_url} alt="" className="w-12 h-12 rounded-full object-cover ring-2 ring-white shadow-md" />
                  ) : (
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center ring-2 ring-white shadow-md">
                      <span className="text-white font-semibold">{entry.user.full_name?.charAt(0) || 'U'}</span>
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-[16pt] text-gray-900">{entry.user.full_name}</p>
                    <p className="text-xs font-normal text-gray-400">{entry.ridesCount} rides</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-[28pt] font-semibold text-gray-900">{entry.totalDistance.toFixed(1)}</p>
                  <p className="text-xs font-normal text-gray-400">km</p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {leaderboardData.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-purple-50 to-blue-50 rounded-full flex items-center justify-center mx-auto mb-5 border border-purple-100">
            <Trophy className="w-10 h-10 text-purple-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Riders Yet This Week</h3>
          <p className="text-sm font-normal text-gray-500">Be the first to log a ride and claim the top spot!</p>
        </motion.div>
      )}

      {/* Prizes Modal */}
      <AnimatePresence>
        {showPrizesModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowPrizesModal(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl relative"
            >
              {/* Close Button */}
              <button
                onClick={() => setShowPrizesModal(false)}
                className="absolute top-4 right-4 w-10 h-10 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors"
              >
                <X className="w-5 h-5 text-gray-600" />
              </button>

              {/* Header */}
              <div className="text-center mb-8">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Trophy className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900">This Week's Prizes</h2>
                <p className="text-sm text-gray-500 mt-2">Real rewards for top performers!</p>
              </div>

              {/* Prize Cards */}
              <div className="space-y-4 mb-6">
                {/* 1st Place */}
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-5 border border-yellow-200/50 shadow-md">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">🥇</div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-gray-900">1st Place</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-3xl">🧸</span>
                        <p className="text-sm font-semibold text-gray-700">XJTLU Teddy Bear</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2nd Place */}
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-2xl p-5 border border-gray-200/50 shadow-md">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">🥈</div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-gray-900">2nd Place</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-3xl">🧲</span>
                        <p className="text-sm font-semibold text-gray-700">XJTLU Fridge Magnet</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3rd Place */}
                <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-5 border border-orange-200/50 shadow-md">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">🥉</div>
                    <div className="flex-1">
                      <p className="text-lg font-bold text-gray-900">3rd Place</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-3xl">🔑</span>
                        <p className="text-sm font-semibold text-gray-700">XJTLU Keychain</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Note */}
              <div className="bg-purple-50 rounded-2xl p-4 border border-purple-100">
                <p className="text-xs text-center text-gray-600 leading-relaxed">
                  <span className="font-semibold">Prizes reset every Monday</span><br />
                  Awarded automatically to top 3 riders
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}