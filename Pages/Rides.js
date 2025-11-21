import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/Components/ui/button";
import ShimmerCard from "../Components/ui/ShimmerCard";
import { Plus, TrendingUp, Clock, Zap, Mountain, Bike, MessageCircle, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

import RideCard from "../Components/rides/RideCard";
import TrackRideDialog from "../Components/rides/TrackRideDialog";
import RideStats from "../Components/rides/RideStats";

const createPageUrl = (pageName) => {
  switch (pageName) {
    case "LiveRide":
      return "/LiveRide";
    default:
      return "/";
  }
};

export default function Rides() {
  const [showTrackRide, setShowTrackRide] = useState(false);
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: rides, isLoading } = useQuery({
    queryKey: ['rides'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.Ride.filter({ created_by: user.email }, '-ride_date');
    },
    initialData: [],
  });

  const totalDistance = rides.reduce((sum, ride) => sum + (ride.distance || 0), 0);
  const totalDuration = rides.reduce((sum, ride) => sum + (ride.duration || 0), 0);
  const totalCalories = rides.reduce((sum, ride) => sum + (ride.calories || 0), 0);
  const avgSpeed = rides.length > 0 
    ? rides.reduce((sum, ride) => sum + (ride.avg_speed || 0), 0) / rides.length 
    : 0;

  const statCards = [
    { icon: TrendingUp, label: "Total Distance", value: totalDistance.toFixed(1), unit: "km", color: "blue" },
    { icon: Clock, label: "Total Time", value: Math.floor(totalDuration / 60), unit: "hours", color: "purple" },
    { icon: Zap, label: "Avg Speed", value: avgSpeed.toFixed(1), unit: "km/h", color: "indigo" },
    { icon: Mountain, label: "Calories", value: totalCalories.toFixed(0), unit: "kcal", color: "red" }
  ];

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <motion.div 
          className="flex justify-between items-center mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        >
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">My Rides</h1>
            <p className="text-gray-500">Track your cycling performance and progress</p>
          </div>
          <motion.div
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <Button
              onClick={() => setShowTrackRide(true)}
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg shadow-purple-500/30"
              size="lg"
            >
              <Plus className="w-5 h-5 mr-2" />
              Log Ride
            </Button>
          </motion.div>
        </motion.div>

        {/* Large Ride Button */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          className="mb-8"
        >
          <motion.button
            onClick={() => navigate(createPageUrl("LiveRide"))}
            className="w-full rounded-3xl p-12 shadow-2xl shadow-purple-500/40 hover:shadow-3xl transition-all duration-300 relative overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 30%, #7C3AED 60%, #6366F1 100%)',
              backgroundSize: '200% 200%',
              animation: 'gradientFlow 8s ease infinite'
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
          >
            <div className="relative z-10 flex flex-col items-center">
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                  rotate: [0, 5, -5, 0]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-6 shadow-xl"
              >
                <Bike className="w-12 h-12 text-white" />
              </motion.div>
              <h2 className="text-4xl font-bold text-white mb-2">Start Riding!</h2>
              <p className="text-purple-100 text-lg">Track your ride in real-time</p>
            </div>
            
            <motion.div
              animate={{
                y: [0, -30, 0],
                scale: [1, 1.15, 1],
                opacity: [0.15, 0.25, 0.15]
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-48 -mt-48"
            />
            <motion.div
              animate={{
                y: [0, 30, 0],
                scale: [1, 1.2, 1],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="absolute bottom-0 left-0 w-72 h-72 bg-indigo-200 rounded-full blur-3xl -ml-36 -mb-36"
            />
          </motion.button>
        </motion.div>

        {/* RideUp AI Module */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1], delay: 0.1 }}
          className="mb-8"
        >
          <motion.button
            onClick={() => navigate("/aichat")}
            className="w-full rounded-3xl p-6 shadow-2xl hover:shadow-3xl transition-all duration-500 relative overflow-hidden group"
            style={{
              background: 'linear-gradient(135deg, #B06CFF 0%, #9A4DFF 35%, #A657FF 70%, #CE8DFF 100%)',
              backgroundSize: '200% 200%',
              boxShadow: '0 20px 60px -10px rgba(166, 87, 255, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1) inset'
            }}
            animate={{
              backgroundPosition: ['0% 50%', '100% 50%', '0% 50%']
            }}
            transition={{
              backgroundPosition: {
                duration: 8,
                repeat: Infinity,
                ease: "easeInOut"
              }
            }}
            whileHover={{ 
              scale: 1.02, 
              boxShadow: '0 25px 70px -5px rgba(166, 87, 255, 0.6), 0 0 0 1px rgba(255, 255, 255, 0.15) inset',
              filter: 'brightness(1.1)'
            }}
            whileTap={{ scale: 0.98 }}
          >
            {/* Flowing gradient overlays */}
            <motion.div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(circle at 30% 50%, rgba(206, 141, 255, 0.3) 0%, transparent 50%)',
              }}
              animate={{
                x: ['-20%', '120%'],
                opacity: [0.3, 0.6, 0.3]
              }}
              transition={{
                duration: 6,
                repeat: Infinity,
                ease: "easeInOut"
              }}
            />
            <motion.div
              className="absolute inset-0"
              style={{
                background: 'radial-gradient(circle at 70% 50%, rgba(122, 56, 255, 0.4) 0%, transparent 50%)',
              }}
              animate={{
                x: ['120%', '-20%'],
                opacity: [0.2, 0.5, 0.2]
              }}
              transition={{
                duration: 7,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1
              }}
            />
            
            {/* Glossy highlight */}
            <div 
              className="absolute top-0 left-0 right-0 h-1/2 opacity-30"
              style={{
                background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, transparent 100%)',
                borderRadius: '1.5rem 1.5rem 0 0'
              }}
            />
            
            <div className="relative z-10 flex items-center gap-4">
              <motion.div 
                className="w-16 h-16 bg-white/25 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-xl flex-shrink-0 border border-white/20"
                whileHover={{ scale: 1.05, rotate: [0, -5, 5, 0] }}
                transition={{ duration: 0.5 }}
              >
                <div className="relative">
                  <MessageCircle className="w-8 h-8 text-white drop-shadow-lg" />
                  <Bike className="w-4 h-4 text-white absolute -bottom-1 -right-1 drop-shadow-md" />
                </div>
              </motion.div>
              <div className="flex-1 text-left">
                <h3 className="text-2xl font-bold text-white mb-1 flex items-center gap-2 drop-shadow-lg">
                  RideUp AI
                  <motion.span 
                    className="text-xl"
                    animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  >
                    ✨
                  </motion.span>
                </h3>
                <p className="text-white/95 text-sm font-medium drop-shadow-md">Ask for cycling tips and personalized advice</p>
              </div>
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Sparkles className="w-7 h-7 text-white flex-shrink-0 drop-shadow-lg" />
              </motion.div>
            </div>
            
            {/* Floating shimmer particles */}
            <motion.div
              animate={{
                y: [0, -30, 0],
                x: [0, 20, 0],
                scale: [1, 1.4, 1],
                opacity: [0.2, 0.4, 0.2]
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 w-72 h-72 bg-white rounded-full blur-3xl -mr-36 -mt-36"
            />
            <motion.div
              animate={{
                y: [0, 30, 0],
                x: [0, -20, 0],
                scale: [1, 1.3, 1],
                opacity: [0.15, 0.3, 0.15]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1.5 }}
              className="absolute bottom-0 left-0 w-56 h-56 bg-pink-200 rounded-full blur-3xl -ml-28 -mb-28"
            />
            <motion.div
              animate={{
                scale: [1, 1.5, 1],
                opacity: [0.1, 0.25, 0.1]
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 3 }}
              className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-300 rounded-full blur-3xl -ml-32 -mt-32"
            />
          </motion.button>
        </motion.div>

        {/* Overall Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ 
                delay: 0.1 + index * 0.05,
                duration: 0.3,
                ease: [0.4, 0, 0.2, 1]
              }}
              whileHover={{ 
                scale: 1.05,
                boxShadow: "0 20px 25px -5px rgba(139, 92, 246, 0.3)"
              }}
              className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 cursor-pointer"
            >
              <div className={`w-12 h-12 bg-gradient-to-br from-${stat.color}-500 to-${stat.color}-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-${stat.color}-500/30`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <p className="text-sm text-gray-500 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-400">{stat.unit}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent Rides */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Rides</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <ShimmerCard key={i} />
              ))
            ) : rides.length > 0 ? (
              rides.map((ride, index) => (
                <RideCard key={ride.id} ride={ride} index={index} />
              ))
            ) : (
              <div className="col-span-full text-center py-20">
                <motion.div 
                  className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <TrendingUp className="w-12 h-12 text-purple-500" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Start Your Journey</h3>
                <p className="text-gray-500 mb-6">Log your first ride and track your progress!</p>
                <motion.div
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <Button
                    onClick={() => setShowTrackRide(true)}
                    className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg"
                    size="lg"
                  >
                    <Plus className="w-5 h-5 mr-2" />
                    Log Your First Ride
                  </Button>
                </motion.div>
              </div>
            )}
          </div>
        </div>
      </div>

      <TrackRideDialog
        open={showTrackRide}
        onClose={() => setShowTrackRide(false)}
      />
    </div>
  );
}