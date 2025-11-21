import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/Components/ui/button";
import { Heart, MessageCircle, Share2, MapPin, TrendingUp, Plus, Trophy } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import PostCard from "../Components/feed/PostCard";
import CreatePostDialog from "../Components/feed/CreatePostDialog";
import FeedStats from "../Components/feed/FeedStats";
import WeeklyLeaderboard from "../Components/leaderboard/WeeklyLeaderboard";

export default function Feed() {
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [activeTab, setActiveTab] = useState("community");
  const queryClient = useQueryClient();

  const { data: posts, isLoading } = useQuery({
    queryKey: ['posts'],
    queryFn: () => base44.entities.Post.list('-created_date'),
    initialData: [],
  });

  const { data: rides } = useQuery({
    queryKey: ['rides'],
    queryFn: () => base44.entities.Ride.list('-created_date', 5),
    initialData: [],
  });

  const likeMutation = useMutation({
    mutationFn: ({ postId, currentLikes }) => 
      base44.entities.Post.update(postId, { likes: currentLikes + 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const handleLike = (post) => {
    likeMutation.mutate({ postId: post.id, currentLikes: post.likes || 0 });
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Hero Section with animated gradient */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative overflow-hidden rounded-3xl p-8 md:p-12 shadow-2xl shadow-purple-500/30"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 50%, #6366F1 100%)',
              backgroundSize: '200% 200%',
              animation: 'gradientFlow 8s ease infinite'
            }}
          >
            <style>{`
              @keyframes gradientFlow {
                0% { background-position: 0% 50%; }
                50% { background-position: 100% 50%; }
                100% { background-position: 0% 50%; }
              }
              @keyframes float {
                0%, 100% { transform: translateY(0px) scale(1); opacity: 0.15; }
                50% { transform: translateY(-30px) scale(1.1); opacity: 0.25; }
              }
            `}</style>
            
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Welcome to RideUp
              </h1>
              <p className="text-xl text-purple-50 mb-6 max-w-2xl">
                Share your cycling adventures, discover new routes, and connect with riders worldwide
              </p>
              <motion.div
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button
                  onClick={() => setShowCreatePost(true)}
                  className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl transition-all duration-300"
                  size="lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Share Your Ride
                </Button>
              </motion.div>
            </div>
            
            {/* Animated floating shapes */}
            <motion.div
              animate={{
                y: [0, -30, 0],
                scale: [1, 1.1, 1],
                opacity: [0.15, 0.25, 0.15]
              }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl -mr-48 -mt-48"
            />
            <motion.div
              animate={{
                y: [0, 30, 0],
                scale: [1, 1.15, 1],
                opacity: [0.1, 0.2, 0.1]
              }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute bottom-0 left-0 w-72 h-72 bg-white rounded-full blur-3xl -ml-36 -mb-36"
            />
            <motion.div
              animate={{
                x: [0, 50, 0],
                y: [0, -20, 0],
                opacity: [0.1, 0.15, 0.1]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute top-1/2 right-1/4 w-64 h-64 bg-indigo-200 rounded-full blur-3xl"
            />
          </motion.div>
        </div>

        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="flex gap-3 overflow-x-auto pb-2">
            <motion.button
              onClick={() => setActiveTab("community")}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-3 rounded-2xl font-medium whitespace-nowrap transition-all duration-300 ${
                activeTab === "community"
                  ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-100"
              }`}
            >
              <MapPin className="w-4 h-4 inline mr-2" />
              Community Feed
            </motion.button>
            <motion.button
              onClick={() => setActiveTab("leaderboard")}
              whileTap={{ scale: 0.95 }}
              className={`px-6 py-3 rounded-2xl font-medium whitespace-nowrap transition-all duration-300 ${
                activeTab === "leaderboard"
                  ? "bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/30"
                  : "bg-white text-gray-600 hover:bg-gray-50 border border-gray-100"
              }`}
            >
              <Trophy className="w-4 h-4 inline mr-2" />
              Weekly Leaderboard
            </motion.button>
          </div>
        </div>

        {/* Content based on active tab */}
        <AnimatePresence mode="wait">
          {activeTab === "community" ? (
            <motion.div
              key="community"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              {/* Stats Overview */}
              <FeedStats rides={rides} posts={posts} />

              {/* Posts Grid */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                  {isLoading ? (
                    Array(6).fill(0).map((_, i) => (
                      <div key={i} className="bg-white rounded-3xl p-6 animate-pulse">
                        <div className="w-full h-48 bg-gray-200 rounded-2xl mb-4" />
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                        <div className="h-3 bg-gray-200 rounded w-1/2" />
                      </div>
                    ))
                  ) : (
                    posts.map((post) => (
                      <PostCard key={post.id} post={post} onLike={handleLike} />
                    ))
                  )}
                </AnimatePresence>
              </div>

              {posts.length === 0 && !isLoading && (
                <div className="text-center py-20">
                  <div className="w-24 h-24 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MapPin className="w-12 h-12 text-purple-500" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">No posts yet</h3>
                  <p className="text-gray-500 mb-6">Be the first to share your cycling adventure!</p>
                  <motion.div
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.02 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <Button
                      onClick={() => setShowCreatePost(true)}
                      className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg"
                    >
                      <Plus className="w-5 h-5 mr-2" />
                      Create Your First Post
                    </Button>
                  </motion.div>
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="leaderboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <WeeklyLeaderboard />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <CreatePostDialog
        open={showCreatePost}
        onClose={() => setShowCreatePost(false)}
      />
    </div>
  );
}