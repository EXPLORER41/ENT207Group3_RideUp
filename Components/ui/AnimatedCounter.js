import React, { useEffect, useRef } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export default function AnimatedCounter({ value, duration = 1, className = "" }) {
  const ref = useRef(null);
  const motionValue = useSpring(0, { 
    stiffness: 100, 
    damping: 30,
    mass: 0.5
  });

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  useEffect(() => {
    const unsubscribe = motionValue.onChange((latest) => {
      if (ref.current) {
        ref.current.textContent = latest.toFixed(2);
      }
    });
    return unsubscribe;
  }, [motionValue]);

  return <span ref={ref} className={className}>0.00</span>;
}