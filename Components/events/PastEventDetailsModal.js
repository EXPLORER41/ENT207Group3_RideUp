import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, MapPin, TrendingUp, Mountain, Clock, Zap, Trophy, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const startMarkerIcon = L.divIcon({
  className: 'custom-marker',
  html: `
    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #10b981 0%, #059669 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4); border: 3px solid white;">
      <span style="color: white; font-weight: bold; font-size: 14px;">S</span>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

const endMarkerIcon = L.divIcon({
  className: 'custom-marker',
  html: `
    <div style="width: 32px; height: 32px; background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4); border: 3px solid white;">
      <span style="color: white; font-weight: bold; font-size: 14px;">E</span>
    </div>
  `,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

function AnimatedPolyline({ positions }) {
  const [visiblePoints, setVisiblePoints] = React.useState([]);

  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      if (index < positions.length) {
        setVisiblePoints(positions.slice(0, index + 1));
        index++;
      } else {
        clearInterval(interval);
      }
    }, 100);
    return () => clearInterval(interval);
  }, [positions]);

  if (visiblePoints.length < 2) return null;

  return (
    <Polyline 
      positions={visiblePoints} 
      color="#8b5cf6" 
      weight={4}
      className="animate-pulse"
    />
  );
}

export default function PastEventDetailsModal({ event, isOpen, onClose }) {
  const difficultyColors = {
    beginner: "from-green-500 to-emerald-600",
    intermediate: "from-yellow-500 to-orange-600",
    advanced: "from-orange-500 to-red-600",
    pro: "from-red-500 to-pink-600"
  };

  const { data: allUsers } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => base44.entities.User.list(),
    initialData: [],
  });

  const participants = allUsers.filter(u => event.participants?.includes(u.email));
  const participantCount = event.participants?.length || 0;

  const mockRouteCoordinates = [
    [51.505, -0.09],
    [51.51, -0.1],
    [51.515, -0.095],
    [51.52, -0.09],
    [51.525, -0.085]
  ];

  const mockStats = {
    distance: event.distance || 25,
    elevation: 450,
    avgSpeed: 28.5,
    duration: "1h 32min"
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-md z-[200] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 50 }}
            transition={{ 
              type: "spring", 
              stiffness: 300, 
              damping: 30,
              duration: 0.3 
            }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
            style={{ 
              scrollBehavior: "smooth",
              overscrollBehavior: "contain" 
            }}
          >
            <motion.div 
              className="relative h-64 overflow-hidden"
              layoutId={`event-image-${event.id}`}
            >
              {event.image_url ? (
                <img
                  src={event.image_url}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-purple-100 to-indigo-100" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              
              <motion.button
                onClick={onClose}
                className="absolute top-4 right-4 w-10 h-10 bg-white/20 backdrop-blur-sm hover:bg-white/30 rounded-full flex items-center justify-center transition-colors"
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <X className="w-5 h-5 text-white" />
              </motion.button>

              <motion.div 
                className="absolute bottom-0 left-0 right-0 p-6"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <motion.h2 
                    className="text-3xl font-bold text-white flex-1"
                    layoutId={`event-title-${event.id}`}
                  >
                    {event.title}
                  </motion.h2>
                  <motion.div 
                    className={`px-4 py-2 bg-gradient-to-r ${difficultyColors[event.difficulty]} text-white text-sm font-semibold rounded-full shadow-lg`}
                    layoutId={`event-difficulty-${event.id}`}
                  >
                    {event.difficulty}
                  </motion.div>
                </div>
              </motion.div>
            </motion.div>

            <div className="p-6 space-y-6">
              <motion.div 
                className="flex items-center justify-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl py-3 border border-green-200"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
              >
                <motion.div 
                  className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center"
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Trophy className="w-4 h-4 text-white" />
                </motion.div>
                <span className="font-semibold text-green-700">Event Completed</span>
              </motion.div>

              <motion.div 
                className="grid grid-cols-2 gap-4"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
              >
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin className="w-5 h-5 text-orange-500" />
                  <span className="text-sm">{event.location}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Clock className="w-5 h-5 text-purple-500" />
                  <span className="text-sm">{format(new Date(event.event_date), 'MMM d, yyyy')}</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-500" />
                  Participants ({participantCount}{event.max_participants ? ` / ${event.max_participants}` : ''} riders)
                </h3>
                <div className="flex flex-wrap gap-3">
                  {participants.map((participant, index) => (
                    <motion.div 
                      key={participant.id} 
                      className="flex items-center gap-2 bg-gray-50 rounded-full pl-1 pr-4 py-1 border border-gray-200"
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.35 + index * 0.05, type: "spring", stiffness: 200 }}
                      whileHover={{ scale: 1.05, boxShadow: "0 4px 12px rgba(139, 92, 246, 0.2)" }}
                    >
                      {participant.avatar_url ? (
                        <img
                          src={participant.avatar_url}
                          alt={participant.full_name}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-bold">
                            {participant.full_name?.charAt(0) || 'U'}
                          </span>
                        </div>
                      )}
                      <span className="text-sm font-medium text-gray-700">{participant.full_name}</span>
                    </motion.div>
                  ))}
                  {participantCount === 0 && (
                    <p className="text-sm text-gray-400">No participants joined this event</p>
                  )}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-500" />
                  Route Map
                </h3>
                <motion.div 
                  className="rounded-2xl overflow-hidden border-2 border-gray-200 h-64"
                  whileHover={{ boxShadow: "0 20px 40px -12px rgba(139, 92, 246, 0.3)" }}
                  transition={{ duration: 0.3 }}
                >
                  <MapContainer
                    center={mockRouteCoordinates[0]}
                    zoom={13}
                    className="h-full w-full"
                    zoomControl={true}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={mockRouteCoordinates[0]} icon={startMarkerIcon} />
                    <Marker position={mockRouteCoordinates[mockRouteCoordinates.length - 1]} icon={endMarkerIcon} />
                    <AnimatedPolyline positions={mockRouteCoordinates} />
                  </MapContainer>
                </motion.div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45 }}
              >
                <h3 className="text-lg font-bold text-gray-900 mb-4">Event Stats</h3>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { icon: TrendingUp, label: "Distance", value: mockStats.distance, unit: "km", color: "blue" },
                    { icon: Mountain, label: "Elevation", value: mockStats.elevation, unit: "meters", color: "purple" },
                    { icon: Zap, label: "Avg Speed", value: mockStats.avgSpeed, unit: "km/h", color: "indigo" },
                    { icon: Clock, label: "Duration", value: mockStats.duration, unit: "total time", color: "emerald" }
                  ].map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      className={`bg-gradient-to-br from-${stat.color}-50 to-${stat.color}-100 rounded-2xl p-4 border border-${stat.color}-200`}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.5 + index * 0.05, type: "spring", stiffness: 200 }}
                      whileHover={{ scale: 1.05, y: -4 }}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                        <span className={`text-sm font-medium text-${stat.color}-700`}>{stat.label}</span>
                      </div>
                      <p className={`text-3xl font-bold text-${stat.color}-900`}>{stat.value}</p>
                      <p className={`text-xs text-${stat.color}-600`}>{stat.unit}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button className="w-full bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white py-6 rounded-2xl shadow-lg shadow-purple-500/30">
                  <Trophy className="w-5 h-5 mr-2" />
                  View Leaderboard
                </Button>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}