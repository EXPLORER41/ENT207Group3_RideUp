import React from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { format } from "date-fns";

export default function EventCard({ event, index, onJoin, isJoined, isPast, onPastEventClick }) {
  const difficultyColors = {
    beginner: "from-green-500 to-emerald-600",
    intermediate: "from-yellow-500 to-orange-600",
    advanced: "from-orange-500 to-red-600",
    pro: "from-red-500 to-pink-600"
  };

  const participantCount = event.participants?.length || 0;
  const isFull = event.max_participants && participantCount >= event.max_participants;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ 
        delay: index * 0.05,
        duration: 0.3,
        ease: [0.4, 0, 0.2, 1]
      }}
      whileHover={isPast ? { 
        scale: 1.02, 
        y: -8,
        boxShadow: "0 25px 50px -12px rgba(139, 92, 246, 0.25)"
      } : { 
        y: -4,
        boxShadow: "0 20px 40px -12px rgba(139, 92, 246, 0.2)"
      }}
      whileTap={isPast ? { scale: 0.98 } : {}}
      onClick={() => isPast && onPastEventClick && onPastEventClick(event)}
      className={`bg-white rounded-3xl overflow-hidden shadow-lg transition-all duration-300 border border-gray-100 ${
        isPast ? 'cursor-pointer' : ''
      }`}
      layoutId={isPast ? `event-${event.id}` : undefined}
    >
      {event.image_url && (
        <motion.div 
          className="relative h-48 overflow-hidden"
          layoutId={isPast ? `event-image-${event.id}` : undefined}
        >
          <motion.img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <motion.div 
            className={`absolute top-3 right-3 px-3 py-1 bg-gradient-to-r ${difficultyColors[event.difficulty]} text-white text-xs font-medium rounded-full shadow-lg`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ delay: index * 0.05 + 0.2, type: "spring", stiffness: 200 }}
            layoutId={isPast ? `event-difficulty-${event.id}` : undefined}
          >
            {event.difficulty}
          </motion.div>
        </motion.div>
      )}

      <div className="p-6">
        <motion.h3 
          className="text-xl font-bold text-gray-900 mb-2"
          layoutId={isPast ? `event-title-${event.id}` : undefined}
        >
          {event.title}
        </motion.h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{event.description}</p>

        <motion.div 
          className="space-y-2 mb-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 + 0.1, duration: 0.3 }}
        >
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4 text-purple-500" />
            <span>{format(new Date(event.event_date), 'MMM d, yyyy • h:mm a')}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <MapPin className="w-4 h-4 text-orange-500" />
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>{event.distance} km</span>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Users className="w-4 h-4 text-blue-500" />
            <span>
              {participantCount}
              {event.max_participants && ` / ${event.max_participants}`} riders
            </span>
          </div>
        </motion.div>

        {!isPast && (
          <motion.div whileTap={{ scale: 0.95 }}>
            <Button
              onClick={() => onJoin(event)}
              disabled={isFull && !isJoined}
              className={`w-full ${
                isJoined
                  ? "bg-gray-200 text-gray-700 hover:bg-gray-300"
                  : "bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white"
              }`}
            >
              {isJoined ? "Leave Event" : isFull ? "Event Full" : "Join Event"}
            </Button>
          </motion.div>
        )}
        {isPast && (
          <motion.div 
            className="text-center py-2 text-sm font-medium bg-green-50 text-green-700 rounded-xl border border-green-200"
            whileHover={{ backgroundColor: "rgba(220, 252, 231, 1)" }}
          >
            Event Completed • Tap to view details
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
 