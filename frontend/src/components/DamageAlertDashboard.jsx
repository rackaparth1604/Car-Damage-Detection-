import React, { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { motion, AnimatePresence } from 'framer-motion';

const DamageAlertDashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Connect to Node.js backend. In production or proxy environment, it points to current host or port 5000.
    const socket = io('http://localhost:5000', {
      withCredentials: true,
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 20000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Connected to backend');
      setIsConnected(true);
    });

    socket.on('disconnect', () => {
      console.log('[Socket] Disconnected from backend');
      setIsConnected(false);
    });

    socket.on('damage_alert', (inspection) => {
      console.log('[Socket] Damage alert received:', inspection);
      
      const newAlert = {
        id: inspection._id,
        bookingId: inspection.bookingId,
        vehicleModel: inspection.vehicleId?.model || 'Aston Martin DB12',
        plateNumber: inspection.vehicleId?.plateNumber || 'LUX-999',
        type: inspection.type,
        damages: inspection.damagesDetected || [],
        timestamp: new Date().toLocaleTimeString(),
      };

      // Push to active alerts list
      setAlerts((prev) => [newAlert, ...prev]);

      // Auto-remove alert after 10 seconds
      setTimeout(() => {
        setAlerts((prev) => prev.filter((a) => a.id !== newAlert.id));
      }, 10000);
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const removeAlert = (id) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'high':
        return {
          border: 'border-red-500/40 shadow-red-500/10',
          text: 'text-red-400 bg-red-950/40 border-red-500/20',
          badge: 'bg-red-500 text-black',
        };
      case 'medium':
        return {
          border: 'border-amber-500/40 shadow-amber-500/10',
          text: 'text-amber-400 bg-amber-950/40 border-amber-500/20',
          badge: 'bg-amber-500 text-black',
        };
      default:
        return {
          border: 'border-yellow-500/40 shadow-yellow-500/10',
          text: 'text-yellow-400 bg-yellow-950/40 border-yellow-500/20',
          badge: 'bg-yellow-500 text-black',
        };
    }
  };

  return (
    <div className="fixed top-24 right-6 z-50 flex flex-col gap-4 w-full max-w-sm pointer-events-none select-none">
      {/* Real-time Status Badge */}
      <div className="self-end mr-2 px-3 py-1 rounded-full luxury-glass border border-white/5 flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-luxury-textMuted pointer-events-auto shadow-md">
        <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-400 animate-pulse' : 'bg-red-400 animate-pulse'}`}></span>
        {isConnected ? 'Alerts Streaming' : 'Connecting to Stream...'}
      </div>

      {/* Alerts Queue */}
      <div className="flex flex-col gap-3.5 w-full pointer-events-auto">
        <AnimatePresence>
          {alerts.map((alert) => {
            // Find highest severity to color-code the card border
            const highestSeverity = alert.damages.reduce((highest, current) => {
              const ranks = { high: 3, medium: 2, low: 1 };
              const curRank = ranks[current.severity?.toLowerCase()] || 0;
              const highRank = ranks[highest?.toLowerCase()] || 0;
              return curRank > highRank ? current.severity : highest;
            }, 'low');

            const style = getSeverityColor(highestSeverity);

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, x: 100, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 120, scale: 0.9, transition: { duration: 0.2 } }}
                transition={{ type: 'spring', damping: 15, stiffness: 120 }}
                whileHover={{ scale: 1.02 }}
                className={`relative p-5 rounded-2xl luxury-glass border ${style.border} shadow-2xl flex flex-col gap-3 overflow-hidden group`}
              >
                {/* Sleek top glowing border bar */}
                <div className={`absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r ${
                  highestSeverity?.toLowerCase() === 'high' 
                    ? 'from-red-600 to-red-400' 
                    : highestSeverity?.toLowerCase() === 'medium'
                    ? 'from-amber-600 to-amber-400'
                    : 'from-yellow-600 to-yellow-400'
                }`}></div>

                {/* Card Title & Close */}
                <div className="flex items-start justify-between">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A880]">
                      System Threat Alert
                    </span>
                    <span className="text-base font-extrabold tracking-wide text-white mt-0.5">
                      {alert.vehicleModel}
                    </span>
                  </div>
                  <button
                    onClick={() => removeAlert(alert.id)}
                    className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 active:scale-95 transition-all"
                    aria-label="Dismiss Alert"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>

                {/* Details Section */}
                <div className="grid grid-cols-2 gap-2 text-xs border-y border-white/5 py-2.5 my-0.5">
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-luxury-textMuted font-bold">Plate Number</span>
                    <span className="font-mono font-bold text-white tracking-wide uppercase">{alert.plateNumber}</span>
                  </div>
                  <div>
                    <span className="block text-[9px] uppercase tracking-wider text-luxury-textMuted font-bold">Inspection Phase</span>
                    <span className="capitalize font-bold text-white">{alert.type}</span>
                  </div>
                </div>

                {/* Damages Detected Sub-List */}
                <div className="space-y-2 max-h-24 overflow-y-auto pr-1">
                  {alert.damages.map((dmg, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-xs py-1.5 px-2.5 rounded-lg bg-black/40 border border-white/5"
                    >
                      <div className="flex flex-col">
                        <span className="font-bold text-gray-200 capitalize">{dmg.part.replace('_', ' ')}</span>
                        <span className="text-[10px] text-luxury-textMuted capitalize">{dmg.damageType}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase tracking-wider ${
                        dmg.severity?.toLowerCase() === 'high'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : dmg.severity?.toLowerCase() === 'medium'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}>
                        {dmg.severity}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer time */}
                <div className="flex items-center justify-between text-[9px] text-luxury-textMuted font-medium uppercase mt-1">
                  <span>Booking: {alert.bookingId}</span>
                  <span>{alert.timestamp}</span>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DamageAlertDashboard;
