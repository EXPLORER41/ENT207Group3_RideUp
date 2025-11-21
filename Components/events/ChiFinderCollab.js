import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/Components/ui/button";
import { Gift, TrendingUp, Clock, Users, Sparkles, CheckCircle2, QrCode, MapPin, Navigation, ChevronRight, ChevronDown } from "lucide-react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle } from
"@/components/ui/dialog";

// Custom vending machine marker icon
const vendingMachineIcon = L.divIcon({
  className: 'custom-vending-marker',
  html: `
    <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
      <div style="
        position: absolute;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: rgba(139, 92, 246, 0.2);
        animation: pulse-ring 2s ease-out infinite;
      "></div>
      <div style="
        position: relative;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background: linear-gradient(135deg, #8B5CF6 0%, #6366F1 100%);
        border: 3px solid white;
        box-shadow: 0 4px 12px rgba(139, 92, 246, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1;
      ">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
          <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z"/>
        </svg>
      </div>
      <style>
        @keyframes pulse-ring {
          0% {
            transform: scale(0.8);
            opacity: 1;
          }
          100% {
            transform: scale(1.4);
            opacity: 0;
          }
        }
      </style>
    </div>
  `,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

// Sample vending machine locations (XJTLU Taicang area)
const vendingMachineLocations = [
{ id: 1, name: "South Gate Entrance", lat: 31.5767, lng: 121.1290 },
{ id: 2, name: "Library Building", lat: 31.5775, lng: 121.1305 },
{ id: 3, name: "Sports Center", lat: 31.5760, lng: 121.1315 },
{ id: 4, name: "Student Center", lat: 31.5780, lng: 121.1295 },
{ id: 5, name: "Academic Building A", lat: 31.5770, lng: 121.1300 }];


export default function ChiFinderCollab() {
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showMapDialog, setShowMapDialog] = useState(false);
  const [isHowItWorksExpanded, setIsHowItWorksExpanded] = useState(false);
  const [voucherCode, setVoucherCode] = useState(null);
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['current-user'],
    queryFn: () => base44.auth.me()
  });

  const { data: rides } = useQuery({
    queryKey: ['user-rides'],
    queryFn: async () => {
      const user = await base44.auth.me();
      return base44.entities.Ride.filter({ created_by: user.email }, '-ride_date');
    },
    initialData: []
  });

  const { data: allRides } = useQuery({
    queryKey: ['all-rides'],
    queryFn: () => base44.entities.Ride.list('-ride_date'),
    initialData: []
  });

  // Calculate current week start/end
  const getWeekBounds = () => {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return { monday, sunday };
  };

  // Calculate this week's distance
  const { monday, sunday } = getWeekBounds();
  const thisWeekRides = rides.filter((ride) => {
    const rideDate = new Date(ride.ride_date);
    return rideDate >= monday && rideDate <= sunday;
  });
  const thisWeekDistance = thisWeekRides.reduce((sum, ride) => sum + (ride.distance || 0), 0);

  // Calculate participants this week
  const thisWeekParticipants = allRides.filter((ride) => {
    const rideDate = new Date(ride.ride_date);
    return rideDate >= monday && rideDate <= sunday && ride.distance >= 20;
  }).length;

  // Check if user already claimed this week
  const [hasClaimed, setHasClaimed] = useState(false);
  useEffect(() => {
    const claimedKey = `chi_finder_claimed_${monday.toISOString().split('T')[0]}`;
    setHasClaimed(localStorage.getItem(claimedKey) === 'true');
  }, [monday]);

  // Calculate countdown to event end (mid-Dec 2025)
  const eventEndDate = new Date('2025-12-15T23:59:59');
  const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

  function calculateTimeLeft() {
    const now = new Date();
    const diff = eventEndDate - now;
    const weeks = Math.floor(diff / (1000 * 60 * 60 * 24 * 7));
    const days = Math.floor(diff % (1000 * 60 * 60 * 24 * 7) / (1000 * 60 * 60 * 24));
    return { weeks, days, total: diff };
  }

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 60000); // Update every minute
    return () => clearInterval(timer);
  }, []);

  const handleClaim = () => {
    // Generate voucher code
    const code = `YQS-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    setVoucherCode(code);

    // Mark as claimed
    const claimedKey = `chi_finder_claimed_${monday.toISOString().split('T')[0]}`;
    localStorage.setItem(claimedKey, 'true');
    setHasClaimed(true);

    setShowQRDialog(true);
  };

  const canClaim = thisWeekDistance >= 20 && !hasClaimed;
  const progress = Math.min(thisWeekDistance / 20 * 100, 100);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl mb-8">

        {/* Hero Image Background */}
        <div
          className="absolute inset-0 bg-cover bg-center rounded-3xl"
          style={{
            backgroundImage: 'url(https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/68f6103322d089244812f51d/b745778e5_6dbdc9172ad244df0b2eb86941ef0e58.jpg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} />

        
        {/* Purple overlay to blend with RideUp theme */}
        <div
          className="absolute inset-0 rounded-3xl"
          style={{
            background: 'rgba(107, 70, 193, 0.15)'
          }} />

        
        {/* Pulsing glow effect */}
        <motion.div
          animate={{
            boxShadow: [
            '0 0 40px rgba(139, 92, 246, 0.4)',
            '0 0 60px rgba(139, 92, 246, 0.6)',
            '0 0 40px rgba(139, 92, 246, 0.4)']

          }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-3xl pointer-events-none" />


        {/* Floating purple bubbles */}
        {[...Array(8)].map((_, i) =>
        <motion.div
          key={i}
          className="absolute w-3 h-3 bg-white/20 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            bottom: -20
          }}
          animate={{
            y: [-20, -600],
            x: [0, (Math.random() - 0.5) * 100],
            opacity: [0, 0.6, 0],
            scale: [0.5, 1.2, 0.5]
          }}
          transition={{
            duration: 6 + Math.random() * 4,
            repeat: Infinity,
            delay: i * 0.8,
            ease: "easeOut"
          }} />

        )}

        {/* Sparkles */}
        {[...Array(12)].map((_, i) =>
        <motion.div
          key={`sparkle-${i}`}
          className="absolute text-white/40"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
            rotate: [0, 180, 360]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            delay: i * 0.3
          }}>

            <Sparkles className="w-4 h-4" />
          </motion.div>
        )}

        {/* Content */}
        <div className="relative z-10 p-8">
          {/* Hero Title Section - Centered */}
          <div className="text-center mb-8 pb-8 border-b border-white/20">
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="inline-flex items-center gap-2 bg-white/25 backdrop-blur-md px-4 py-2 rounded-full mb-6 border border-white/30">

              <Gift className="w-4 h-4 text-white" />
              <span className="text-white font-bold text-sm tracking-wide">CHI-FINDER COLLAB</span>
              <Sparkles className="w-4 h-4 text-yellow-300" />
            </motion.div>

            <motion.h2
              className="text-5xl md:text-6xl font-black text-white mb-4 drop-shadow-2xl"
              style={{
                textShadow: '0 0 30px rgba(139, 92, 246, 0.8), 0 0 60px rgba(139, 92, 246, 0.6), 0 2px 10px rgba(0, 0, 0, 0.3)',
                WebkitTextStroke: '2px rgba(139, 92, 246, 0.5)'
              }}
              animate={{ scale: [1, 1.02, 1] }}
              transition={{ duration: 3, repeat: Infinity }}>

              Ride & Refresh
            </motion.h2>
            
            <p className="text-white text-2xl font-bold mb-6 drop-shadow-lg">
              Free Yuanqi Senlin Every Week!
            </p>

            {/* Logos */}
            <div className="flex items-center justify-center gap-6">
              <motion.div
                className="text-white font-bold text-xl drop-shadow-lg"
                style={{ textShadow: '0 0 20px rgba(139, 92, 246, 0.8)' }}
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}>

                RideUp
              </motion.div>
              <div className="w-2 h-2 bg-white rounded-full"></div>
              <motion.div
                className="text-white font-bold text-xl drop-shadow-lg"
                style={{ textShadow: '0 0 20px rgba(139, 92, 246, 0.8)' }}
                animate={{ opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2, repeat: Infinity, delay: 1 }}>

                Chi-Finder
              </motion.div>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6 items-center">
            {/* Left: Info */}
            <div className="flex flex-col items-center md:items-start">

              {/* Event period & countdown */}
              <div className="bg-purple-600/90 backdrop-blur-md rounded-3xl p-6 mb-6 border-4 border-white shadow-2xl shadow-purple-900/50 w-full">
                <div className="flex items-center gap-3 mb-3">
                  <Clock className="w-7 h-7 text-white drop-shadow-lg" />
                  <span className="text-white font-bold text-xl drop-shadow-lg">Event Period</span>
                </div>
                <p className="text-white font-semibold text-lg mb-2 drop-shadow">Nov 1 – Mid-Dec 2025</p>
                {timeLeft.total > 0 &&
                <p className="text-yellow-300 font-black text-2xl drop-shadow-lg">
                    {timeLeft.weeks} weeks {timeLeft.days} days left
                  </p>
                }
              </div>

              {/* How it works - Collapsible */}
              <motion.div
                className="bg-purple-600/90 backdrop-blur-md rounded-3xl border-4 border-white shadow-2xl shadow-purple-900/50 mb-6 w-full overflow-hidden"
                initial={false}>

                <button
                  onClick={() => setIsHowItWorksExpanded(!isHowItWorksExpanded)}
                  className="w-full p-6 flex items-center justify-between text-left focus:outline-none">

                  <h3 className="text-white font-black text-2xl flex items-center gap-3 drop-shadow-lg">How to get the Beverage!


                  </h3>
                  <motion.div
                    animate={{ rotate: isHowItWorksExpanded ? 180 : 0 }}
                    transition={{ duration: 0.3 }}>

                    <ChevronDown className="w-6 h-6 text-white drop-shadow-lg" />
                  </motion.div>
                </button>

                <AnimatePresence initial={false}>
                  {isHowItWorksExpanded &&
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}>

                      <div className="px-6 pb-6">
                        <ul className="text-white font-semibold text-base space-y-3 drop-shadow border-t border-white/20 pt-4">
                          <li>✓ Ride ≥20 km in any natural week (Mon-Sun)</li>
                          <li>✓ Earn ONE free Yuanqi Senlin voucher</li>
                          <li>✓ Chance resets every Monday automatically</li>
                          <li>✓ Unclaimed vouchers expire at week end</li>
                          <li>✓ Maximum 1 drink per week</li>
                        </ul>
                      </div>
                    </motion.div>
                  }
                </AnimatePresence>
              </motion.div>

              {/* Participants counter */}
              <div className="flex items-center gap-2 text-white/90 text-sm mb-8">
                <Users className="w-4 h-4" />
                <span>{thisWeekParticipants} riders already claimed this week</span>
              </div>

              {/* Map Section - Mobile */}
              <motion.button
                onClick={() => setShowMapDialog(true)}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                aria-label="View vending machine map locations"
                className="md:hidden w-full bg-white/20 backdrop-blur-xl rounded-3xl p-1 border-4 border-white/40 shadow-2xl shadow-purple-900/30 mt-2 transition-all group overflow-hidden">

                <div className="bg-gradient-to-br from-purple-500/20 to-indigo-600/20 rounded-[20px] p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="bg-white/20 p-2 rounded-xl backdrop-blur-sm">
                        <MapPin className="w-6 h-6 text-white drop-shadow-md" />
                      </div>
                      <span className="text-white font-bold text-lg drop-shadow-lg text-left leading-tight">Find Vending<br />Machines</span>
                    </div>
                    <div className="bg-white/20 rounded-full p-1.5 backdrop-blur-sm group-active:scale-90 transition-transform duration-200">
                      <ChevronRight className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  
                  {/* Stylized Mini Map Graphic */}
                  <div className="w-full h-32 bg-indigo-900/30 rounded-2xl relative overflow-hidden border border-white/20 group-active:border-white/40 transition-colors">
                    {/* Abstract Map Pattern */}
                    <svg className="absolute inset-0 w-full h-full opacity-30" xmlns="http://www.w3.org/2000/svg">
                      <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.5" />
                      </pattern>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                      
                      {/* Roads */}
                      <path d="M -10 80 Q 50 50 100 80 T 200 50" stroke="white" strokeWidth="2" fill="none" strokeOpacity="0.4" />
                      <path d="M 100 150 Q 150 100 200 120" stroke="white" strokeWidth="2" fill="none" strokeOpacity="0.4" />
                    </svg>
                    
                    {/* Location Pins Animation */}
                    <div className="absolute inset-0">
                       <motion.div
                        className="absolute top-1/3 left-1/4"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}>

                         <div className="w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
                         <div className="w-8 h-8 bg-white/20 rounded-full absolute -top-2.5 -left-2.5 animate-ping" />
                       </motion.div>
                       
                       <motion.div
                        className="absolute bottom-1/3 right-1/3"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}>

                         <div className="w-2 h-2 bg-white/80 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.6)]" />
                       </motion.div>

                       <motion.div
                        className="absolute top-1/4 right-1/4"
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 1 }}>

                         <div className="w-2.5 h-2.5 bg-white/90 rounded-full shadow-[0_0_9px_rgba(255,255,255,0.7)]" />
                       </motion.div>
                    </div>
                    
                    {/* Overlay Text */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
                      <span className="text-white font-semibold text-sm tracking-wide bg-black/30 px-4 py-1.5 rounded-full border border-white/20 backdrop-blur-md group-hover:bg-black/40 transition-colors">
                        Tap to view locations
                      </span>
                    </div>
                  </div>
                </div>
              </motion.button>
            </div>

            {/* Right: Progress & Action */}
            <div className="bg-white/15 backdrop-blur-md rounded-3xl p-8 border border-white/30 w-full space-y-6">

              {/* Map Section - Desktop */}
              <motion.button
                onClick={() => setShowMapDialog(true)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="hidden md:block w-full bg-purple-600/90 backdrop-blur-md rounded-3xl p-6 border-4 border-white shadow-2xl shadow-purple-900/50 transition-all hover:bg-purple-600/100">

                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <MapPin className="w-7 h-7 text-white drop-shadow-lg" />
                    <span className="text-white font-bold text-xl drop-shadow-lg">See where the vouchers are</span>
                  </div>
                  <Navigation className="w-6 h-6 text-white drop-shadow-lg" />
                </div>
                <div className="w-full h-40 bg-white/20 rounded-2xl flex items-center justify-center border-2 border-white/40">
                  <div className="text-center">
                    <MapPin className="w-16 h-16 text-white mx-auto mb-2 opacity-60" />
                    <p className="text-white text-base font-semibold drop-shadow">Click to view all vending machines</p>
                  </div>
                </div>
              </motion.button>

              {/* Progress or Status */}
              <div className="mb-6">
                {canClaim ?
                <motion.div
                  animate={{ scale: [1, 1.02, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                  className="text-center">

                    <CheckCircle2 className="w-16 h-16 text-green-300 mx-auto mb-3" />
                    <p className="text-white font-bold text-xl mb-2">You did it! 🎉</p>
                    <p className="text-white/90 text-sm">You've ridden {thisWeekDistance.toFixed(1)} km this week</p>
                  </motion.div> :
                hasClaimed ?
                <div className="text-center">
                    <Gift className="w-16 h-16 text-white/50 mx-auto mb-3" />
                    <p className="text-white font-bold text-lg mb-2">Claimed this week! 🥤</p>
                    <p className="text-white/80 text-sm">Next chance Monday!</p>
                  </div> :

                <div className="text-center">
                    <div className="relative w-32 h-32 mx-auto mb-4">
                      {/* Background circle */}
                      <svg className="w-full h-full transform -rotate-90">
                        <circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="rgba(255, 255, 255, 0.2)"
                        strokeWidth="8"
                        fill="none" />

                        <motion.circle
                        cx="64"
                        cy="64"
                        r="56"
                        stroke="white"
                        strokeWidth="8"
                        fill="none"
                        strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 56}`}
                        strokeDashoffset={`${2 * Math.PI * 56 * (1 - progress / 100)}`}
                        initial={{ strokeDashoffset: 2 * Math.PI * 56 }}
                        animate={{ strokeDashoffset: 2 * Math.PI * 56 * (1 - progress / 100) }}
                        transition={{ duration: 1, ease: "easeOut" }} />

                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-white font-bold text-2xl">{thisWeekDistance.toFixed(1)}</span>
                        <span className="text-white/80 text-xs">/ 20 km</span>
                      </div>
                    </div>
                    <p className="text-white font-semibold mb-1">{thisWeekDistance.toFixed(1)} / 20 km this week</p>
                    <p className="text-white/80 text-sm">
                      {thisWeekDistance < 20 ? `${(20 - thisWeekDistance).toFixed(1)} km to go · Almost there!` : 'You made it!'}
                    </p>
                  </div>
                }
              </div>

              {/* Action Button */}
              <Button
                onClick={handleClaim}
                disabled={!canClaim}
                className={`w-full py-7 text-lg font-bold rounded-2xl transition-all duration-300 ${
                canClaim ?
                'bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 hover:from-purple-600 hover:via-purple-700 hover:to-indigo-700 text-white shadow-2xl shadow-purple-900/50 hover:shadow-purple-900/70' :
                'bg-white/20 text-white/50 cursor-not-allowed'}`
                }>

                {canClaim ?
                <>
                    <Gift className="w-6 h-6 mr-2" />
                    CLAIM YOUR FREE DRINK
                  </> :
                hasClaimed ?
                <>
                    <CheckCircle2 className="w-6 h-6 mr-2" />
                    Claimed This Week
                  </> :

                <>
                    <TrendingUp className="w-6 h-6 mr-2" />
                    Keep Riding to Unlock
                  </>
                }
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-center">Your Free Drink! 🥤</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <div className="w-48 h-48 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-3xl flex items-center justify-center mx-auto mb-6 border-4 border-purple-500">
              <QrCode className="w-24 h-24 text-purple-600" />
            </div>
            <p className="text-lg font-bold text-gray-900 mb-2">Redemption Code</p>
            <p className="text-3xl font-mono font-bold text-purple-600 mb-4 tracking-wider">{voucherCode}</p>
            <p className="text-sm text-gray-500 mb-2">Show this code at any Chi-Finder vending machine</p>
            <p className="text-xs text-gray-400">Valid for 7 days</p>
          </div>
          <Button
            onClick={() => setShowQRDialog(false)}
            className="w-full bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700">

            Got It!
          </Button>
        </DialogContent>
      </Dialog>

      {/* Map Dialog */}
      <Dialog open={showMapDialog} onOpenChange={setShowMapDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden p-0">
          <DialogHeader className="p-6 pb-4 bg-gradient-to-r from-purple-500 to-indigo-600">
            <DialogTitle className="text-2xl font-bold text-white flex items-center gap-3">
              <MapPin className="w-7 h-7" />
              Vending Machine Locations
            </DialogTitle>
            <p className="text-white/90 text-sm mt-2">Find your nearest Chi-Finder vending machine to redeem your voucher</p>
          </DialogHeader>
          <div className="h-[500px] w-full">
            <MapContainer
              center={[31.5770, 121.1300]}
              zoom={15}
              className="h-full w-full"
              zoomControl={true}>

              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {vendingMachineLocations.map((location) =>
              <Marker
                key={location.id}
                position={[location.lat, location.lng]}
                icon={vendingMachineIcon}>

                  <Popup>
                    <div className="text-center p-2">
                      <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center mx-auto mb-2">
                        <Gift className="w-5 h-5 text-white" />
                      </div>
                      <p className="font-bold text-gray-900 mb-1">{location.name}</p>
                      <p className="text-xs text-gray-500">Chi-Finder Vending Machine</p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
          <div className="p-6 bg-gray-50 border-t">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Sparkles className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900 mb-1">Quick Tips</p>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Click on any purple marker to see the location name</li>
                  <li>• Show your voucher code at any machine</li>
                  <li>• Vouchers expire 7 days after claiming</li>
                </ul>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      </>);

}