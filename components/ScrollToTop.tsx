'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [isFlying, setIsFlying] = useState(false);
  const isFlyingRef = useRef(false);

  useEffect(() => {
    isFlyingRef.current = isFlying;
  }, [isFlying]);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          // If the plane is currently flying, completely ignore scroll events!
          // This prevents it from stopping mid-air when it reaches the top.
          if (!isFlyingRef.current) {
            setIsVisible(window.scrollY > 300);
          }
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    if (isFlying) return;
    setIsFlying(true);
    
    // Smooth scroll to top
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });

    // Let the plane fly off the screen for a full 2.5 seconds (slower flight), THEN hide it.
    setTimeout(() => {
      setIsVisible(false);
    }, 2500);

    // Wait an extra 300ms (until the 0.3s exit animation is completely finished) 
    // before resetting the flight state. This guarantees it won't snap/fall back down!
    setTimeout(() => {
      setIsFlying(false);
    }, 2800);
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          // I removed `scale: 0` here. When the parent scales to 0, it visually pulls the child (which is 2000px away) 
          // back towards the center of the screen, creating the illusion of it "falling down". 
          // Fading it out completely fixes this!
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          // Moved back to the right corner to prevent overlapping with content
          className="fixed bottom-8 right-6 md:right-12 z-[999] w-20 h-20 cursor-pointer group"
          onClick={scrollToTop}
          aria-label="Scroll to top"
        >
          {/* The Glowing Circle Background (Completely disappears when clicked) */}
          <motion.div 
            className="absolute inset-0 rounded-full border-2 border-[#00d4ff] bg-[#0a0e27]/90 backdrop-blur-md shadow-[0_0_15px_rgba(0,212,255,0.4)] group-hover:shadow-[0_0_25px_rgba(0,212,255,0.8)] group-hover:bg-[#00d4ff]/20 transition-colors duration-300"
            animate={{ opacity: isFlying ? 0 : 1, scale: isFlying ? 0.8 : 1 }}
            transition={{ duration: 0.3 }}
          />

          {/* The Glider SVG (Launches out of the circle) */}
          <motion.div
            className="absolute inset-0 flex items-center justify-center transform-gpu"
            animate={
              isFlying 
                ? { y: -2000 } // Using numeric pixels to ensure it flies all the way off screen safely
                : { y: 0 }     // Completely static when not flying (no bobbing)
            }
            transition={
              isFlying 
                ? { duration: 2.5, ease: "easeInOut" } // SLOWER FLIGHT
                : { duration: 0 }
            }
          >
            <svg
              width="50"
              height="50"
              viewBox="0 0 100 100"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_8px_10px_rgba(0,0,0,0.6)] overflow-visible"
            >
              <defs>
                {/* Gradient for the smoke trail */}
                <linearGradient id="smokeTrailGradient" x1="50" y1="88" x2="50" y2="400" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.9" />
                  <stop offset="20%" stopColor="#f1f5f9" stopOpacity="0.6" />
                  <stop offset="100%" stopColor="#e2e8f0" stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Propeller Rotation */}
              <motion.g
                style={{ transformOrigin: '50px 8px' }}
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: isFlying ? 0.05 : 0.4, ease: 'linear' }}
              >
                {/* Propeller Blur Effect */}
                <ellipse cx="50" cy="8" rx="24" ry="3" fill="rgba(255, 255, 255, 0.4)" />
                {/* Propeller Blade */}
                <path d="M26 8 L74 8" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
              </motion.g>
              
              {/* Motor (Silver & Orange) */}
              <rect x="46" y="10" width="8" height="4" fill="#cbd5e1" />
              <rect x="45" y="14" width="10" height="4" fill="#ea580c" />
              
              {/* Wooden Firewall */}
              <rect x="43" y="18" width="14" height="4" fill="#b45309" />

              {/* Fuselage - Boxy White Foam Board */}
              <rect x="42" y="22" width="16" height="66" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
              
              {/* Main Wing - Straight Boxy Foam Board */}
              <rect x="6" y="42" width="88" height="18" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
              
              {/* Packing Tape Mark in Center of Wing */}
              <rect x="41" y="42" width="18" height="18" fill="rgba(255,255,255,0.6)" stroke="#e2e8f0" strokeWidth="1" />
              <line x1="44" y1="42" x2="56" y2="60" stroke="#f1f5f9" strokeWidth="2" />
              <line x1="56" y1="42" x2="44" y2="60" stroke="#f1f5f9" strokeWidth="2" />

              {/* Horizontal Stabilizer - Boxy */}
              <rect x="28" y="80" width="44" height="8" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
              
              {/* Vertical Stabilizer - Top edge visible */}
              <rect x="49" y="74" width="2" height="14" fill="#94a3b8" />

              {/* Continuous Light-Colored Smoke Trail */}
              <AnimatePresence>
                {isFlying && (
                  <motion.path
                    d="M46 88 L54 88 L60 400 L40 400 Z"
                    fill="url(#smokeTrailGradient)"
                    initial={{ opacity: 0, scaleY: 0 }}
                    animate={{ opacity: [0, 1, 0], scaleY: [0.1, 1, 1.2] }}
                    transition={{ duration: 2.5, ease: "easeOut" }}
                    style={{ transformOrigin: "50px 88px" }}
                    exit={{ opacity: 0 }}
                  />
                )}
              </AnimatePresence>
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
