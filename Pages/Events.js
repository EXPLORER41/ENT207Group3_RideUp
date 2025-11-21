import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/Components/ui/button";
import ShimmerCard from "../Components/ui/ShimmerCard";
import { Plus, Calendar as CalendarIcon } from "lucide-react";
import { motion } from "framer-motion";

import EventCard from "../Components/events/EventCard";
import CreateEventDialog from "../Components/events/CreateEventDialog";
import PastEventDetailsModal from "../Components/events/PastEventDetailsModal";
import ChiFinderCollab from "../Components/events/ChiFinderCollab";

export default function Events() {
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [selectedPastEvent, setSelectedPastEvent] = useState(null);
  const queryClient = useQueryClient();

  const { data: events, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => base44.entities.Event.list('-event_date'),
    initialData: [],
  });

  const { data: user } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const joinEventMutation = useMutation({
    mutationFn: async ({ eventId, currentParticipants }) => {
      const participants = [...currentParticipants, user.email];
      return base44.entities.Event.update(eventId, { participants });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const leaveEventMutation = useMutation({
    mutationFn: async ({ eventId, currentParticipants }) => {
      const participants = currentParticipants.filter(p => p !== user.email);
      return base44.entities.Event.update(eventId, { participants });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] });
    },
  });

  const handleJoinEvent = (event) => {
    if (!user) return;
    
    const isJoined = event.participants?.includes(user.email);
    if (isJoined) {
      leaveEventMutation.mutate({
        eventId: event.id,
        currentParticipants: event.participants || []
      });
    } else {
      joinEventMutation.mutate({
        eventId: event.id,
        currentParticipants: event.participants || []
      });
    }
  };

  const upcomingEvents = events.filter(e => new Date(e.event_date) >= new Date());
  const pastEvents = events.filter(e => new Date(e.event_date) < new Date());

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header with animated gradient */}
        <div className="mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="relative overflow-hidden rounded-3xl p-8 md:p-12 shadow-2xl shadow-purple-500/30"
            style={{
              background: 'linear-gradient(135deg, #8B5CF6 0%, #A855F7 40%, #EC4899 100%)',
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
            
            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
                Cycling Events
              </h1>
              <p className="text-xl text-purple-50 mb-6 max-w-2xl">
                Join group rides, races, and cycling meetups in your area
              </p>
              <motion.div
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button
                  onClick={() => setShowCreateEvent(true)}
                  className="bg-white text-purple-600 hover:bg-purple-50 shadow-lg hover:shadow-xl transition-all duration-300"
                  size="lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Create Event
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
              className="absolute bottom-0 left-0 w-72 h-72 bg-pink-200 rounded-full blur-3xl -ml-36 -mb-36"
            />
            <motion.div
              animate={{
                x: [0, -40, 0],
                y: [0, 20, 0],
                opacity: [0.1, 0.15, 0.1]
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 2 }}
              className="absolute top-1/3 left-1/4 w-64 h-64 bg-purple-200 rounded-full blur-3xl"
            />
          </motion.div>
        </div>

        {/* Chi-Finder Collaboration - Pinned at Top */}
        <ChiFinderCollab />

        {/* Upcoming Events */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
            <CalendarIcon className="w-7 h-7 text-purple-500" />
            Upcoming Events
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <ShimmerCard key={i} />
              ))
            ) : upcomingEvents.length > 0 ? (
              upcomingEvents.map((event, index) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={index}
                  onJoin={handleJoinEvent}
                  isJoined={event.participants?.includes(user?.email)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <motion.div 
                  className="w-20 h-20 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <CalendarIcon className="w-10 h-10 text-purple-500" />
                </motion.div>
                <p className="text-gray-500">No upcoming events. Create one!</p>
              </div>
            )}
          </div>
        </div>

        {/* Past Events */}
        {pastEvents.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Past Events</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastEvents.map((event, index) => (
                <EventCard
                  key={event.id}
                  event={event}
                  index={index}
                  isPast={true}
                  onPastEventClick={setSelectedPastEvent}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <CreateEventDialog
        open={showCreateEvent}
        onClose={() => setShowCreateEvent(false)}
      />

      {selectedPastEvent && (
        <PastEventDetailsModal
          event={selectedPastEvent}
          isOpen={!!selectedPastEvent}
          onClose={() => setSelectedPastEvent(null)}
        />
      )}
    </div>
  );
}