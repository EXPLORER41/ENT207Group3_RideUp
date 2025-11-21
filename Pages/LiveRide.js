import React, { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { Textarea } from "@/Components/ui/textarea";
import { StopCircle, MapPin, Clock, TrendingUp, Share2, Zap, Camera, Upload, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Clean, professional location marker (like Google Maps/Strava)
const customMarkerIcon = L.divIcon({
  className: 'custom-marker',
  html: `
    <div style="position: relative; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center;">
      <!-- Subtle accuracy ring -->
      <div style="
        position: absolute;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        background: rgba(139, 92, 246, 0.15);
        border: 2px solid rgba(139, 92, 246, 0.4);
        animation: breathe 3s ease-in-out infinite;
      "></div>
      <!-- Solid location puck -->
      <div style="
        position: relative;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: #8B5CF6;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
        z-index: 1;
      "></div>
      <style>
        @keyframes breathe {
          0%, 100% {
            transform: scale(1);
            opacity: 0.6;
          }
          50% {
            transform: scale(1.1);
            opacity: 0.3;
          }
        }
      </style>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16]
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, 15);
    }
  }, [center, map]);
  return null;
}

export default function LiveRide() {
  const [isRiding, setIsRiding] = useState(true);
  const [startTime] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);
  const [distance, setDistance] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(null);
  const [path, setPath] = useState([]);
  const [showSummary, setShowSummary] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showShareScreen, setShowShareScreen] = useState(false);
  const [rideStats, setRideStats] = useState(null);
  const [shareData, setShareData] = useState({
    title: "",
    content: "",
    image_url: ""
  });
  const [uploadingImage, setUploadingImage] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const saveRideMutation = useMutation({
    mutationFn: (data) => base44.entities.Ride.create(data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['rides'] });
      queryClient.invalidateQueries({ queryKey: ['user-rides'] });
      // Don't navigate immediately, show share screen instead
      setTimeout(() => {
        setShowSummary(false);
        setShowShareScreen(true);
      }, 2000);
    },
  });

  const sharePostMutation = useMutation({
    mutationFn: (data) => base44.entities.Post.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      navigate(createPageUrl("Feed"));
    },
  });

  useEffect(() => {
    // Get user's location
    if (navigator.geolocation && isRiding) {
      const watchId = navigator.geolocation.watchPosition(
        (position) => {
          const newPos = [position.coords.latitude, position.coords.longitude];
          setCurrentPosition(newPos);
          
          // Add to path and calculate distance
          setPath(prevPath => {
            const newPath = [...prevPath, newPos];
            if (prevPath.length > 0) {
              const lastPos = prevPath[prevPath.length - 1];
              const dist = calculateDistance(lastPos, newPos);
              setDistance(prev => prev + dist);
            }
            return newPath;
          });
        },
        (error) => console.error("Location error:", error),
        { enableHighAccuracy: true, maximumAge: 0 }
      );

      return () => navigator.geolocation.clearWatch(watchId);
    }
  }, [isRiding]);

  useEffect(() => {
    // Update elapsed time
    if (isRiding) {
      const interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRiding, startTime]);

  const calculateDistance = (pos1, pos2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (pos2[0] - pos1[0]) * Math.PI / 180;
    const dLon = (pos2[1] - pos1[1]) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(pos1[0] * Math.PI / 180) * Math.cos(pos2[0] * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const formatTime = (seconds) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return hrs > 0 
      ? `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
      : `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStopRide = () => {
    setIsRiding(false);
    setShowSummary(true);
    setShowConfirmDialog(false);
    
    // Save ride to database
    const durationMinutes = Math.floor(elapsedTime / 60);
    const avgSpeed = durationMinutes > 0 ? (distance / durationMinutes) * 60 : 0;
    const calories = Math.floor(distance * 35); // Rough estimate
    
    const stats = {
      distance: parseFloat(distance.toFixed(2)),
      duration: durationMinutes,
      avgSpeed: parseFloat(avgSpeed.toFixed(1)),
      calories: calories,
      elapsedTime: elapsedTime
    };
    
    setRideStats(stats);
    
    // Pre-fill share data
    setShareData({
      title: `🚴 Just completed a ${stats.distance} km ride!`,
      content: `Crushed ${stats.distance} km in ${formatTime(elapsedTime)}! 💪\n\n📊 Ride Stats:\n⚡ Avg Speed: ${stats.avgSpeed} km/h\n🔥 Calories: ${stats.calories} kcal\n⏱️ Duration: ${formatTime(elapsedTime)}`,
      image_url: ""
    });
    
    saveRideMutation.mutate({
      title: `Ride on ${new Date().toLocaleDateString()}`,
      distance: stats.distance,
      duration: stats.duration,
      avg_speed: stats.avgSpeed,
      calories: stats.calories,
      elevation: 0,
      difficulty: "moderate",
      weather: "sunny",
      ride_date: new Date().toISOString()
    });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      setShareData(prev => ({ ...prev, image_url: file_url }));
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleShareToCommunity = () => {
    sharePostMutation.mutate({
      title: shareData.title,
      content: shareData.content,
      image_url: shareData.image_url || undefined,
      tags: ["ride", "cycling", "fitness"],
      likes: 0
    });
  };

  const handleSkipShare = () => {
    navigate(createPageUrl("Rides"));
  };

  return (
    <div className="fixed inset-0 bg-white flex flex-col">
      {/* Map Background - Lower z-index */}
      <div className="absolute inset-0 z-0">
        {currentPosition ? (
          <MapContainer
            center={currentPosition}
            zoom={15}
            className="h-full w-full"
            zoomControl={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapUpdater center={currentPosition} />
            {currentPosition && <Marker position={currentPosition} icon={customMarkerIcon} />}
            {path.length > 1 && (
              <Polyline positions={path} color="#8b5cf6" weight={4} />
            )}
          </MapContainer>
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-purple-100 to-indigo-100 flex items-center justify-center">
            <div className="text-center">
              <MapPin className="w-12 h-12 text-purple-500 mx-auto mb-4 animate-bounce" />
              <p className="text-lg font-semibold text-gray-700">Getting your location...</p>
            </div>
          </div>
        )}
      </div>

      {/* Stats Overlay - Higher z-index, positioned below header on desktop */}
      <div className="absolute top-0 md:top-16 left-0 right-0 z-20 pointer-events-none">
        <div className="p-4">
          <div className="grid grid-cols-2 gap-3 pointer-events-auto">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-1">
                <Clock className="w-4 h-4 text-purple-600" />
                <span className="text-xs text-purple-600 font-medium">Time</span>
              </div>
              <p className="text-2xl font-bold text-purple-900">{formatTime(elapsedTime)}</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-gray-100"
            >
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-indigo-600" />
                <span className="text-xs text-indigo-600 font-medium">Distance</span>
              </div>
              <p className="text-2xl font-bold text-indigo-900">{distance.toFixed(2)} km</p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Fixed Bottom Stop Button - Highest z-index, always visible with extra padding on mobile */}
      {isRiding && (
        <div className="fixed bottom-0 left-0 right-0 z-[100]">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/95 backdrop-blur-xl border-t border-gray-200 shadow-2xl"
          >
            <div className="max-w-screen-lg mx-auto px-4 pt-4 pb-24 md:pb-4">
              <Button
                onClick={() => setShowConfirmDialog(true)}
                size="lg"
                className="w-full bg-red-500 hover:bg-red-600 text-white shadow-xl rounded-2xl py-6 text-lg font-semibold"
              >
                <StopCircle className="w-6 h-6 mr-2" />
                End Ride
              </Button>
            </div>
          </motion.div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {showConfirmDialog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[120]"
            onClick={() => setShowConfirmDialog(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <StopCircle className="w-10 h-10 text-red-500" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">End This Ride?</h2>
                <p className="text-gray-500">Are you sure you want to end this ride? Your progress will be saved.</p>
              </div>

              <div className="flex gap-3">
                <Button
                  onClick={() => setShowConfirmDialog(false)}
                  variant="outline"
                  className="flex-1 py-6 text-lg font-semibold rounded-2xl"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleStopRide}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-6 text-lg font-semibold rounded-2xl"
                >
                  End Ride
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Modal */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-[110]"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">Ride Complete!</h2>
                <p className="text-gray-500">Great job out there!</p>
              </div>

              <div className="space-y-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl p-4">
                  <p className="text-sm text-blue-600 font-medium mb-1">Total Time</p>
                  <p className="text-3xl font-bold text-blue-900">{formatTime(elapsedTime)}</p>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-4">
                  <p className="text-sm text-purple-600 font-medium mb-1">Total Distance</p>
                  <p className="text-3xl font-bold text-purple-900">{distance.toFixed(2)} km</p>
                </div>
              </div>

              <p className="text-center text-sm text-gray-500">
                {saveRideMutation.isPending ? "Saving your ride..." : "Ride saved successfully!"}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share to Community Screen */}
      <AnimatePresence>
        {showShareScreen && rideStats && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-br from-purple-50 via-white to-indigo-50 flex items-center justify-center p-4 z-[110] overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl my-8"
            >
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/40">
                  <Share2 className="w-10 h-10 text-white" />
                </div>
                <h2 className="text-3xl font-bold text-gray-900 mb-2">Share Your Achievement!</h2>
                <p className="text-gray-500">Let the community celebrate with you</p>
              </div>

              {/* Ride Stats Summary */}
              <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-6 mb-6 border border-purple-100">
                <h3 className="text-sm font-semibold text-purple-900 mb-4 text-center">Your Ride Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{rideStats.distance}</p>
                    <p className="text-xs text-gray-500">km</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <Clock className="w-6 h-6 text-blue-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{formatTime(rideStats.elapsedTime)}</p>
                    <p className="text-xs text-gray-500">duration</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <Zap className="w-6 h-6 text-indigo-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{rideStats.avgSpeed}</p>
                    <p className="text-xs text-gray-500">km/h avg</p>
                  </div>
                  <div className="text-center">
                    <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center mx-auto mb-2 shadow-sm">
                      <TrendingUp className="w-6 h-6 text-red-600" />
                    </div>
                    <p className="text-2xl font-bold text-gray-900">{rideStats.calories}</p>
                    <p className="text-xs text-gray-500">kcal</p>
                  </div>
                </div>
              </div>

              {/* Post Customization */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Post Title</label>
                  <Input
                    value={shareData.title}
                    onChange={(e) => setShareData(prev => ({ ...prev, title: e.target.value }))}
                    placeholder="Add a title..."
                    className="rounded-2xl border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Description</label>
                  <Textarea
                    value={shareData.content}
                    onChange={(e) => setShareData(prev => ({ ...prev, content: e.target.value }))}
                    placeholder="Share your experience..."
                    className="rounded-2xl border-gray-200 focus:border-purple-500 focus:ring-purple-500 min-h-[120px]"
                  />
                </div>

                {/* Image Upload */}
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">Add Photo (Optional)</label>
                  {shareData.image_url ? (
                    <div className="relative rounded-2xl overflow-hidden">
                      <img src={shareData.image_url} alt="Preview" className="w-full h-48 object-cover" />
                      <button
                        onClick={() => setShareData(prev => ({ ...prev, image_url: "" }))}
                        className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center text-white shadow-lg transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label className="border-2 border-dashed border-gray-300 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-purple-400 hover:bg-purple-50/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        disabled={uploadingImage}
                      />
                      {uploadingImage ? (
                        <div className="flex flex-col items-center">
                          <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mb-2" />
                          <p className="text-sm text-gray-500">Uploading...</p>
                        </div>
                      ) : (
                        <>
                          <Upload className="w-10 h-10 text-gray-400 mb-2" />
                          <p className="text-sm text-gray-600 font-medium">Click to upload a photo</p>
                          <p className="text-xs text-gray-400 mt-1">PNG, JPG up to 10MB</p>
                        </>
                      )}
                    </label>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button
                  onClick={handleSkipShare}
                  variant="outline"
                  className="flex-1 py-6 text-lg font-semibold rounded-2xl border-2"
                >
                  Skip
                </Button>
                <Button
                  onClick={handleShareToCommunity}
                  disabled={sharePostMutation.isPending}
                  className="flex-1 bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white py-6 text-lg font-semibold rounded-2xl shadow-lg shadow-purple-500/40"
                >
                  {sharePostMutation.isPending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Share2 className="w-5 h-5 mr-2" />
                      Share to Community
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}