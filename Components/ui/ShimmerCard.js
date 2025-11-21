import React from "react";
import { motion } from "framer-motion";

export default function ShimmerCard({ className = "" }) {
  return (
    <div className={`bg-white rounded-3xl overflow-hidden ${className}`}>
      <motion.div
        className="relative h-48 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]"
        animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
      <div className="p-6 space-y-3">
        <motion.div
          className="h-6 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] rounded-lg w-3/4"
          animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.1 }}
        />
        <motion.div
          className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] rounded w-1/2"
          animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.2 }}
        />
        <motion.div
          className="h-4 bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%] rounded w-full"
          animate={{ backgroundPosition: ["0% 0%", "100% 0%"] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear", delay: 0.3 }}
        />
      </div>
    </div>
  );
}