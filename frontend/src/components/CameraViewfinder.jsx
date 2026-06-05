import React, { useEffect, useRef, useState } from 'react';

// Function to generate the silhouette with a dynamic stroke color
const getSilhouette = (angle, strokeClass) => {
  const commonClasses = `w-full h-full stroke-[2] fill-none opacity-60 select-none pointer-events-none absolute inset-0 transition-colors duration-500 ${strokeClass}`;
  
  switch (angle) {
    case 'front':
      return (
        <svg viewBox="0 0 400 300" className={commonClasses}>
          <path d="M120 120 L280 120 L260 80 L140 80 Z" />
          <path d="M140 80 Q200 75 260 80" />
          <path d="M100 150 L300 150 L280 120 L120 120 Z" />
          <rect x="150" y="165" width="100" height="25" rx="5" />
          <circle cx="125" cy="160" r="12" />
          <circle cx="275" cy="160" r="12" />
          <path d="M90 135 Q75 130 90 125" />
          <path d="M310 135 Q325 130 310 125" />
          <path d="M70 170 L330 170 L320 200 L80 200 Z" />
          <rect x="95" y="200" width="40" height="25" rx="4" />
          <rect x="265" y="200" width="40" height="25" rx="4" />
        </svg>
      );
    case 'rear':
      return (
        <svg viewBox="0 0 400 300" className={commonClasses}>
          <path d="M125 115 L275 115 L255 75 L145 75 Z" />
          <path d="M145 75 Q200 70 255 75" />
          <path d="M95 145 L305 145 L275 115 L125 115 Z" />
          <path d="M100 150 L130 150 L125 160 L100 160 Z" />
          <path d="M300 150 L270 150 L275 160 L300 160 Z" />
          <rect x="160" y="160" width="80" height="25" rx="2" />
          <path d="M75 165 L325 165 L315 195 L85 195 Z" />
          <rect x="95" y="195" width="45" height="25" rx="4" />
          <rect x="260" y="195" width="45" height="25" rx="4" />
        </svg>
      );
    case 'left':
      return (
        <svg viewBox="0 0 400 300" className={commonClasses}>
          <path d="M80 150 C 90 100, 180 80, 280 115 C 330 135, 340 145, 350 155" />
          <path d="M350 155 L340 175 L310 178 L310 185" />
          <circle cx="140" cy="185" r="28" />
          <circle cx="280" cy="185" r="28" />
          <path d="M80 150 L60 160 L65 180 L112 185" />
          <path d="M168 185 L252 185" />
          <path d="M130 120 L195 105 L270 115 L260 135 L125 135 Z" />
          <line x1="195" y1="105" x2="195" y2="135" />
          <line x1="160" y1="145" x2="175" y2="145" />
          <line x1="225" y1="145" x2="240" y2="145" />
        </svg>
      );
    case 'right':
      return (
        <svg viewBox="0 0 400 300" className={commonClasses}>
          <path d="M320 150 C 310 100, 220 80, 120 115 C 70 135, 60 145, 50 155" />
          <path d="M50 155 L60 175 L90 178 L90 185" />
          <circle cx="260" cy="185" r="28" />
          <circle cx="120" cy="185" r="28" />
          <path d="M320 150 L340 160 L335 180 L288 185" />
          <path d="M232 185 L148 185" />
          <path d="M270 120 L205 105 L130 115 L140 135 L275 135 Z" />
          <line x1="205" y1="105" x2="205" y2="135" />
          <line x1="240" y1="145" x2="225" y2="145" />
          <line x1="175" y1="145" x2="160" y2="145" />
        </svg>
      );
    default:
      return null;
  }
};

const CameraViewfinder = ({ currentAngle, onCapture }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [permissionState, setPermissionState] = useState('pending'); // pending, granted, denied
  const [errorMessage, setErrorMessage] = useState('');
  const [alignmentStatus, setAlignmentStatus] = useState('misaligned'); // misaligned, aligned

  const startCamera = async () => {
    setPermissionState('pending');
    setErrorMessage('');
    
    // Stop any existing tracks
    stopCamera();

    try {
      const constraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPermissionState('granted');
    } catch (err) {
      console.error('Camera capture access error:', err);
      setPermissionState('denied');
      setErrorMessage(
        err.name === 'NotAllowedError' 
          ? 'Camera access denied. Please verify application permissions in browser settings.' 
          : 'Unable to connect to camera device. Ensure camera is plugged in and functional.'
      );
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [currentAngle]);

  // Simulated AI Alignment Logic
  useEffect(() => {
    if (permissionState === 'granted') {
      setAlignmentStatus('misaligned');
      
      // Simulate user taking 3 seconds to align the car
      const alignTimer = setTimeout(() => {
        setAlignmentStatus('aligned');
        
        // Auto capture after 1 second of perfect alignment
        const captureTimer = setTimeout(() => {
          handleSnap();
        }, 1000);

        return () => clearTimeout(captureTimer);
      }, 3000);

      return () => clearTimeout(alignTimer);
    }
  }, [permissionState, currentAngle]);

  const handleSnap = () => {
    if (videoRef.current) {
      const video = videoRef.current;
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onCapture(dataUrl);
    }
  };

  const strokeClass = alignmentStatus === 'aligned' ? 'stroke-emerald-500 drop-shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'stroke-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]';

  return (
    <div className="relative w-full max-w-lg aspect-[4/3] rounded-2xl overflow-hidden bg-black/60 shadow-2xl border border-white/5 flex flex-col items-center justify-center">
      {permissionState === 'granted' ? (
        <>
          {/* Active Camera Viewfinder */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover select-none pointer-events-none"
          />

          {/* Dynamic Silhouette Overlay */}
          {getSilhouette(currentAngle, strokeClass)}

          {/* Guide Overlay Text */}
          <div className={`absolute top-4 left-4 bg-black/70 backdrop-blur-md px-3 py-1.5 rounded-full border flex items-center gap-2 transition-colors duration-500 ${alignmentStatus === 'aligned' ? 'border-emerald-500/50' : 'border-red-500/50'}`}>
            <span className={`w-2 h-2 rounded-full animate-pulse ${alignmentStatus === 'aligned' ? 'bg-emerald-400' : 'bg-red-500'}`}></span>
            <span className={`text-xs font-bold tracking-wider uppercase transition-colors duration-500 ${alignmentStatus === 'aligned' ? 'text-emerald-400' : 'text-red-400'}`}>
              {alignmentStatus === 'aligned' ? 'Perfect Alignment - Capturing...' : `Align Car - ${currentAngle}`}
            </span>
          </div>

        </>
      ) : (
        /* Fallback UI: Camera Permissions Denied or Pending */
        <div className="p-8 text-center flex flex-col items-center justify-center gap-6 h-full max-w-md">
          {permissionState === 'pending' ? (
            <div className="flex flex-col items-center gap-4">
              <div className="w-12 h-12 rounded-full border-t-2 border-[#C5A880] animate-spin"></div>
              <p className="text-sm text-gray-400">Requesting camera device stream...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-red-950/40 border border-red-500/30 flex items-center justify-center text-red-400 mb-2">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">Camera Access Required</h3>
              <p className="text-sm text-gray-400 leading-relaxed">
                {errorMessage}
                <br /><br />
                <span className="text-red-400 font-semibold">Security Note: Uploading from gallery is disabled. Live camera capture is mandatory.</span>
              </p>
              
              <div className="flex w-full mt-4">
                <button
                  onClick={startCamera}
                  className="w-full px-4 py-2.5 rounded-lg font-medium text-black bg-[#C5A880] hover:bg-[#B4956D] active:scale-98 transition-all text-sm"
                >
                  Retry Camera Request
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default CameraViewfinder;
