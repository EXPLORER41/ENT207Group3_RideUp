import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, MapPin, Calendar, User, Bike } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: "Community", path: createPageUrl("Feed"), icon: Home },
    { name: "Rides", path: createPageUrl("Rides"), icon: MapPin },
    { name: "Riding", path: createPageUrl("LiveRide"), icon: Bike, isCenter: true },
    { name: "Events", path: createPageUrl("Events"), icon: Calendar },
    { name: "Me", path: createPageUrl("Profile"), icon: User },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50/40 to-indigo-50/30">
      <style>{`
        :root {
          --primary: 139 92 246;
          --primary-hover: 124 58 237;
          --accent: 168 85 247;
          --accent-hover: 147 51 234;
          --navy: 15 23 42;
        }
        .hexagon {
          width: 70px;
          height: 70px;
          position: relative;
          clip-path: polygon(30% 0%, 70% 0%, 100% 50%, 70% 100%, 30% 100%, 0% 50%);
          background: linear-gradient(135deg, #8b5cf6 0%, #a855f7 50%, #6366f1 100%);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          align-items: center;
          justify-content: center;
        }
        @keyframes pulse-glow {
          0%, 100% {
            filter: drop-shadow(0 0 20px rgba(139, 92, 246, 0.4)) drop-shadow(0 0 40px rgba(139, 92, 246, 0.2));
          }
          50% {
            filter: drop-shadow(0 0 30px rgba(139, 92, 246, 0.6)) drop-shadow(0 0 60px rgba(139, 92, 246, 0.3));
          }
        }
        .hexagon-button {
          background: none;
          border: none;
          padding: 0;
          margin: 0;
          cursor: pointer;
          animation: pulse-glow 2s ease-in-out infinite;
          width: 70px;
          height: 70px;
        }
        /* Smooth scrolling with momentum */
        * {
          -webkit-overflow-scrolling: touch;
        }
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(139, 92, 246, 0.3);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(139, 92, 246, 0.5);
        }
      `}</style>
      
      {/* Header - Only show on desktop */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-xl border-b border-purple-100 hidden md:block"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <motion.div 
              className="flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
            >
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 via-purple-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-purple-500/40 hover:shadow-purple-500/60 transition-shadow">
                <Bike className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-purple-500 to-indigo-600 bg-clip-text text-transparent">
                RideUp
              </span>
            </motion.div>
            <nav className="flex items-center gap-1">
              {navItems.filter(item => !item.isCenter).map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                >
                  <motion.div
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                      isActive(item.path)
                        ? "bg-gradient-to-r from-purple-500 via-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-500/40"
                        : "text-gray-600 hover:text-purple-600 hover:bg-purple-50"
                    }`}
                  >
                    {item.name}
                  </motion.div>
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="pt-0 md:pt-16 pb-24 md:pb-8"
      >
        <AnimatePresence mode="wait">
          {children}
        </AnimatePresence>
      </motion.main>

      {/* Bottom Navigation - Mobile Only */}
      <motion.nav 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 100, damping: 20, delay: 0.1 }}
        className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-xl border-t border-purple-100 shadow-2xl"
      >
        <div className="flex justify-around items-center h-20 px-2 relative">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            
            if (item.isCenter) {
              return (
                <div key={item.name} className="flex-1 flex justify-center">
                  <motion.button
                    onClick={() => navigate(item.path)}
                    className="hexagon-button absolute top-0"
                    whileTap={{ scale: 0.9, y: 4 }}
                    whileHover={{ scale: 1.05, y: -4 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    <motion.div 
                      className={`hexagon ${active ? 'scale-110' : ''}`}
                      animate={{ 
                        scale: active ? 1.1 : 1,
                        filter: active 
                          ? "drop-shadow(0 0 30px rgba(139, 92, 246, 0.6))" 
                          : "drop-shadow(0 0 20px rgba(139, 92, 246, 0.4))"
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 20 }}
                    >
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={active ? "active" : "inactive"}
                          initial={{ scale: 0, rotate: -180, opacity: 0 }}
                          animate={{ scale: 1, rotate: 0, opacity: 1 }}
                          exit={{ scale: 0, rotate: 180, opacity: 0 }}
                          transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                        >
                          <Icon className="w-8 h-8 text-white" />
                        </motion.div>
                      </AnimatePresence>
                    </motion.div>
                  </motion.button>
                </div>
              );
            }
            
            return (
              <Link
                key={item.name}
                to={item.path}
                className="flex flex-col items-center gap-1 flex-1 py-2"
              >
                <motion.div
                  whileTap={{ scale: 0.9 }}
                  whileHover={{ scale: 1.05, y: -2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  className="relative"
                >
                  <motion.div
                    animate={{
                      backgroundColor: active ? "rgba(139, 92, 246, 1)" : "rgba(0, 0, 0, 0)",
                      boxShadow: active 
                        ? "0 10px 25px -5px rgba(139, 92, 246, 0.4), 0 8px 10px -6px rgba(139, 92, 246, 0.4)" 
                        : "none"
                    }}
                    transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                    className="w-12 h-12 flex items-center justify-center rounded-2xl"
                  >
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={active ? "active" : "inactive"}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.8, opacity: 0 }}
                        transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                      >
                        <Icon className={`w-6 h-6 transition-colors ${active ? "text-white" : "text-gray-400"}`} />
                      </motion.div>
                    </AnimatePresence>
                  </motion.div>
                </motion.div>
                <motion.span 
                  animate={{ 
                    color: active ? "rgb(147 51 234)" : "rgb(107 114 128)",
                    scale: active ? 1.05 : 1
                  }}
                  transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                  className="text-xs font-medium"
                >
                  {item.name}
                </motion.span>
              </Link>
            );
          })}
        </div>
      </motion.nav>
    </div>
  );
}