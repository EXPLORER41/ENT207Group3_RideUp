import React from "react";
import { useLocation } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Calendar, MapPin, User as UserIcon } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function UserProfile() {
  const location = useLocation();
  const userEmail = new URLSearchParams(location.search).get('email');

  const { data: rides } = useQuery({
    queryKey: ['user-rides', userEmail],
    queryFn: () => base44.entities.Ride.filter({ created_by: userEmail }, '-ride_date'),
    initialData: [],
    enabled: !!userEmail
  });

  const { data: posts } = useQuery({
    queryKey: ['user-posts', userEmail],
    queryFn: () => base44.entities.Post.filter({ created_by: userEmail }, '-created_date'),
    initialData: [],
    enabled: !!userEmail
  });

  const totalDistance = rides.reduce((sum, ride) => sum + (ride.distance || 0), 0);
  const userName = userEmail?.split('@')[0] || 'Rider';

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Profile Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 p-8 mb-8 shadow-2xl shadow-purple-500/30"
        >
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-2xl mb-4">
              <span className="text-4xl font-bold text-transparent bg-gradient-to-br from-purple-500 to-indigo-600 bg-clip-text">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">{userName}</h1>
            <p className="text-purple-100 mb-4">{userEmail}</p>
            
            <div className="flex gap-6 mt-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{rides.length}</p>
                <p className="text-purple-100 text-sm">Rides</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{totalDistance.toFixed(0)} km</p>
                <p className="text-purple-100 text-sm">Distance</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{posts.length}</p>
                <p className="text-purple-100 text-sm">Posts</p>
              </div>
            </div>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24" />
        </motion.div>

        {/* Recent Posts */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Posts</h2>
          <div className="grid md:grid-cols-2 gap-6">
            {posts.length > 0 ? (
              posts.slice(0, 6).map((post, index) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100"
                >
                  {post.image_url && (
                    <div className="h-48 overflow-hidden">
                      <img
                        src={post.image_url}
                        alt={post.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                      {post.content}
                    </p>
                    {post.location && (
                      <div className="flex items-center gap-2 text-sm text-gray-500">
                        <MapPin className="w-4 h-4 text-purple-500" />
                        <span>{post.location}</span>
                      </div>
                    )}
                    <p className="text-xs text-gray-400 mt-2">
                      {post.created_date && format(new Date(post.created_date), 'MMM d, yyyy')}
                    </p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-2 text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <UserIcon className="w-8 h-8 text-purple-500" />
                </div>
                <p className="text-gray-500">No posts yet</p>
              </div>
            )}
          </div>
        </div>

        {/* Recent Rides */}
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent Rides</h2>
          <div className="space-y-4">
            {rides.length > 0 ? (
              rides.slice(0, 5).map((ride, index) => (
                <motion.div
                  key={ride.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-4 shadow-md border border-gray-100 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{ride.title}</h4>
                      <p className="text-sm text-gray-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {ride.ride_date && format(new Date(ride.ride_date), 'MMM d, yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">{ride.distance?.toFixed(1)} km</p>
                    <p className="text-xs text-gray-500">{ride.duration} min</p>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-purple-500" />
                </div>
                <p className="text-gray-500">No rides yet</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}