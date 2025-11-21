import React from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function AnimatedButton({ children, onClick, className, ...props }) {
  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 17 }}
    >
      <Button onClick={onClick} className={className} {...props}>
        {children}
      </Button>
    </motion.div>
  );
}