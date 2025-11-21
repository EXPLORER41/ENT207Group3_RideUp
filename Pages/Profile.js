import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Award, TrendingUp, Target, Calendar, LogOut, Camera, Upload, ChevronRight, Edit2, GraduationCap } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/Components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

import ProfileStats from "../Components/profile/ProfileStats";
import AchievementBadges from "../Components/profile/AchievementBadges";
import ActivityChart from "../Components/profile/ActivityChart";
import XJTLUInfoEditor from "../Components/profile/XJTLUInfoEditor";

export default function Profile() {
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [showXJTLUEditor, setShowXJTLUEditor] = useState(false);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const { data: rides } = useQuery({
    queryKey: ['user-rides'],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Ride.filter({ created_by: currentUser.email }, '-ride_date');
    },
    initialData: [],
  });

  const { data: posts } = useQuery({
    queryKey: ['user-posts'],
    queryFn: async () => {
      const currentUser = await base44.auth.me();
      return base44.entities.Post.filter({ created_by: currentUser.email }, '-created_date');
    },
    initialData: [],
  });

  const updateAvatarMutation = useMutation({
    mutationFn: (avatar_url) => base44.auth.updateMe({ avatar_url }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const updateXJTLUInfoMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      updateAvatarMutation.mutate(file_url);
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const totalDistance = rides.reduce((sum, ride) => sum + (ride.distance || 0), 0);
  const totalCalories = rides.reduce((sum, ride) => sum + (ride.calories || 0), 0);
  const totalRides = rides.length;

  const handleXJTLUSave = (data) => {
    updateXJTLUInfoMutation.mutate(data);
  };

  const hasXJTLUInfo = user?.xjtlu_role && user?.xjtlu_school;
  const xjtluDisplayText = hasXJTLUInfo
    ? user.xjtlu_role === "Undergraduate Student"
      ? [user.xjtlu_year, user.xjtlu_school, user.xjtlu_major].filter(Boolean).join(" · ")
      : [user.xjtlu_role, user.xjtlu_school].filter(Boolean).join(" · ")
    : null;

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Profile Header with animated gradient */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl p-8 md:p-12 mb-8 shadow-2xl shadow-purple-500/30"
          style={{
            background: 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 50%, #EC4899 100%)',
            backgroundSize: '200% 200%',
            animation: 'gradientFlow 8s ease infinite'
          }}
        >
          <style jsx>{`
            @keyframes gradientFlow {
              0% { background-position: 0% 50%; }
              50% { background-position: 100% 50%; }
              100% { background-position: 0% 50%; }
            }
          `}</style>
          
          <div className="relative z-10 flex flex-col md:flex-row items-center gap-6">
            <div className="relative group">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt="Avatar"
                  className="w-32 h-32 rounded-full object-cover shadow-2xl ring-4 ring-white/30"
                />
              ) : (
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl ring-4 ring-white/30">
                  <span className="text-5xl font-bold text-transparent bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text">
                    {user?.full_name?.charAt(0) || 'U'}
                  </span>
                </div>
              )}
              <label className="absolute bottom-0 right-0 w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center cursor-pointer shadow-lg hover:bg-purple-700 transition-colors opacity-0 group-hover:opacity-100">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  disabled={uploadingAvatar}
                />
                {uploadingAvatar ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Camera className="w-5 h-5 text-white" />
                )}
              </label>
            </div>
            <div className="text-center md:text-left flex-1">
              <h1 className="text-4xl font-bold text-white mb-2">
                {user?.full_name || 'Rider'}
              </h1>
              <p className="text-purple-100 text-lg mb-4">{user?.email}</p>
              <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <Link to={createPageUrl("Rides")} className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 hover:bg-white/30 transition-colors cursor-pointer">
                  <p className="text-white font-semibold">{totalRides}</p>
                  <p className="text-purple-100 text-sm">Rides</p>
                </Link>
                <Link to={createPageUrl("Rides")} className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 hover:bg-white/30 transition-colors cursor-pointer">
                  <p className="text-white font-semibold">{totalDistance.toFixed(0)} km</p>
                  <p className="text-purple-100 text-sm">Distance</p>
                </Link>
                <Link to={createPageUrl("Feed")} className="bg-white/20 backdrop-blur-sm rounded-2xl px-4 py-2 hover:bg-white/30 transition-colors cursor-pointer">
                  <p className="text-white font-semibold">{posts.length}</p>
                  <p className="text-purple-100 text-sm">Posts</p>
                </Link>
              </div>
            </div>
            <Button
              onClick={() => base44.auth.logout()}
              variant="outline"
              className="bg-white/20 backdrop-blur-sm text-white border-white/30 hover:bg-white/30"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
          
          {/* Animated floating shapes */}
          <motion.div
            animate={{
              y: [0, -25, 0],
              scale: [1, 1.1, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-0 right-0 w-80 h-80 bg-white rounded-full blur-3xl -mr-40 -mt-40"
          />
          <motion.div
            animate={{
              y: [0, 25, 0],
              scale: [1, 1.15, 1],
              opacity: [0.08, 0.15, 0.08]
            }}
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute bottom-0 left-0 w-64 h-64 bg-pink-200 rounded-full blur-3xl -ml-32 -mb-32"
          />
        </motion.div>

        {/* XJTLU Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          onClick={() => setShowXJTLUEditor(true)}
          className="mb-8 cursor-pointer"
        >
          <div className="relative overflow-hidden rounded-[20px] p-6 shadow-lg hover:shadow-xl transition-all duration-300"
            style={{
              background: 'linear-gradient(135deg, #A855F7 0%, #EC4899 100%)',
              height: '90px'
            }}
          >
            <div className="relative z-10 flex items-center justify-between h-full">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center flex-shrink-0 shadow-md overflow-hidden">
                  <img 
                    src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f6103322d089244812f51d/0ba493df3_Logo_XJTLU.jpg" 
                    alt="XJTLU" 
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-white mb-1">XJTLU Info</p>
                  {hasXJTLUInfo ? (
                    <p className="text-white/90 text-sm truncate">{xjtluDisplayText}</p>
                  ) : (
                    <p className="text-white/90 text-sm">Complete your campus profile to unlock exclusive leaderboards & events</p>
                  )}
                </div>
              </div>
              <div className="flex-shrink-0 ml-3">
                {hasXJTLUInfo ? (
                  <Edit2 className="w-5 h-5 text-white/80" />
                ) : (
                  <ChevronRight className="w-6 h-6 text-white" />
                )}
              </div>
            </div>
            
            {/* Glassmorphism effect */}
            <motion.div
              animate={{
                scale: [1, 1.1, 1],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 w-40 h-40 bg-white rounded-full blur-3xl -mr-20 -mt-20"
            />
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link to={createPageUrl("Rides")}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-blue-500/30">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <p className="text-gray-500 mb-2">Total Distance</p>
              <p className="text-4xl font-bold text-gray-900 mb-1">{totalDistance.toFixed(1)}</p>
              <p className="text-sm text-gray-400">kilometers traveled</p>
            </motion.div>
          </Link>

          <Link to={createPageUrl("Rides")}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-red-500/30">
                <Target className="w-7 h-7 text-white" />
              </div>
              <p className="text-gray-500 mb-2">Calories Burned</p>
              <p className="text-4xl font-bold text-gray-900 mb-1">{totalCalories.toFixed(0)}</p>
              <p className="text-sm text-gray-400">total energy spent</p>
            </motion.div>
          </Link>

          <Link to={createPageUrl("Rides")}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-3xl p-6 shadow-lg border border-gray-100 hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer"
            >
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/30">
                <Calendar className="w-7 h-7 text-white" />
              </div>
              <p className="text-gray-500 mb-2">Active Days</p>
              <p className="text-4xl font-bold text-gray-900 mb-1">{rides.length}</p>
              <p className="text-sm text-gray-400">days on the bike</p>
            </motion.div>
          </Link>
        </div>

        {/* Achievement Badges */}
        <AchievementBadges totalDistance={totalDistance} totalRides={totalRides} />

        {/* Activity Chart */}
        <ActivityChart rides={rides} />
      </div>

      {/* XJTLU Info Editor */}
      <XJTLUInfoEditor
        isOpen={showXJTLUEditor}
        onClose={() => setShowXJTLUEditor(false)}
        currentData={user}
        onSave={handleXJTLUSave}
      />
    </div>
  );
}