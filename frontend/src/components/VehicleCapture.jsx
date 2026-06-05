import React, { useState, useEffect } from 'react';
import CameraViewfinder from './CameraViewfinder';

const ANGLES = ['front', 'rear', 'left', 'right'];

const VehicleCapture = () => {
  // Capture states
  const [images, setImages] = useState({
    front: null,
    rear: null,
    left: null,
    right: null,
  });
  const [currentAngle, setCurrentAngle] = useState('front');

  // Form states
  const [bookingId, setBookingId] = useState('BK-' + Math.floor(1000 + Math.random() * 9000));
  const [selectedVehicle, setSelectedVehicle] = useState('');
  const [inspectionType, setInspectionType] = useState('pickup');

  // Async states
  const [vehicles, setVehicles] = useState([]);
  const [isLoadingVehicles, setIsLoadingVehicles] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState(null); // { success: boolean, message: string, id?: string }

  // Fetch available vehicles on load for easy testing
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await fetch('/api/vehicles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            plateNumber: 'LUX-' + Math.floor(100 + Math.random() * 900),
            model: 'Aston Martin DB12',
            status: 'available',
          }),
        });
        const data = await res.json();
        
        // Load whatever vehicles we can
        // For testing purposes, we automatically seed one vehicle so they always have selection
        if (data.success) {
          setVehicles([data.vehicle]);
          setSelectedVehicle(data.vehicle._id);
        }
      } catch (err) {
        console.error('Failed to fetch/seed vehicles:', err);
      } finally {
        setIsLoadingVehicles(false);
      }
    };

    fetchVehicles();
  }, []);

  const handleCapture = (dataUrl) => {
    setImages((prev) => ({
      ...prev,
      [currentAngle]: dataUrl,
    }));

    // Find the next uncaptured angle
    const nextIndex = ANGLES.indexOf(currentAngle) + 1;
    const nextUncaptured = ANGLES.find((angle, index) => index >= nextIndex && !images[angle]);
    
    if (nextUncaptured) {
      setCurrentAngle(nextUncaptured);
    } else {
      // If none forward, find first empty overall
      const firstEmpty = ANGLES.find((angle) => !images[angle] && angle !== currentAngle);
      if (firstEmpty) {
        setCurrentAngle(firstEmpty);
      }
    }
  };

  const isAllCaptured = ANGLES.every((angle) => images[angle] !== null);

  const handleSubmit = async () => {
    if (!bookingId.trim()) {
      alert('Please enter a Booking ID');
      return;
    }
    if (!selectedVehicle) {
      alert('Please select a Vehicle');
      return;
    }
    if (!isAllCaptured) {
      alert('Please capture all 4 vehicle angles before submitting');
      return;
    }

    setIsSubmitting(true);
    setSubmitResult(null);

    // Package images into the API structure
    const formattedImages = ANGLES.map((angle) => ({
      url: images[angle], // base64 string
      angle: angle,
    }));

    try {
      const response = await fetch('/api/inspections/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          bookingId,
          vehicleId: selectedVehicle,
          type: inspectionType,
          images: formattedImages,
        }),
      });

      const data = await response.json();

      if (response.status === 202 && data.success) {
        setSubmitResult({
          success: true,
          message: 'Inspection submitted and queued for damage analysis.',
          id: data.inspectionId,
        });
        // Clear snapshots
        setImages({ front: null, rear: null, left: null, right: null });
        setCurrentAngle('front');
      } else {
        setSubmitResult({
          success: false,
          message: data.message || 'Inspection submission failed validation checks.',
        });
      }
    } catch (error) {
      console.error('Submission error:', error);
      setSubmitResult({
        success: false,
        message: 'Could not connect to server. Please verify your connection.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full max-w-5xl px-4 py-8 mx-auto text-white">
      {/* Header */}
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight uppercase gold-gradient-text">
          Handover Inspection
        </h1>
        <p className="max-w-md mx-auto mt-2 text-sm text-luxury-textMuted leading-relaxed">
          Premium vehicle condition checklist. Capture exactly four perspectives to start the automated damage audit.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Panel: Configuration Form & Stepper */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl luxury-glass border border-white/5 space-y-5">
            <h2 className="text-lg font-bold tracking-wide text-white border-b border-white/10 pb-3 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#C5A880] rounded"></span>
              Details Configuration
            </h2>

            {/* Booking ID */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase font-semibold tracking-wider text-luxury-textMuted">
                Booking Reference
              </label>
              <input
                type="text"
                value={bookingId}
                onChange={(e) => setBookingId(e.target.value)}
                placeholder="e.g. BK-9872"
                className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#C5A880] transition-colors text-sm"
              />
            </div>

            {/* Vehicle Selection */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase font-semibold tracking-wider text-luxury-textMuted">
                Assigned Vehicle
              </label>
              {isLoadingVehicles ? (
                <div className="h-11 rounded-xl bg-black/20 border border-white/5 animate-pulse flex items-center px-4">
                  <span className="text-xs text-luxury-textMuted">Seeding active vehicle...</span>
                </div>
              ) : (
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="px-4 py-3 rounded-xl bg-black/40 border border-white/10 text-white focus:outline-none focus:border-[#C5A880] transition-colors text-sm cursor-pointer"
                >
                  <option value="" disabled>Select Vehicle</option>
                  {vehicles.map((v) => (
                    <option key={v._id} value={v._id} className="bg-[#18181C]">
                      {v.model} ({v.plateNumber})
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Handover Phase Type */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase font-semibold tracking-wider text-luxury-textMuted">
                Handover Stage
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => setInspectionType('pickup')}
                  className={`py-3 rounded-xl font-semibold text-xs tracking-wider uppercase border transition-all ${
                    inspectionType === 'pickup'
                      ? 'bg-[#C5A880] text-black border-transparent'
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                  }`}
                >
                  Pickup
                </button>
                <button
                  onClick={() => setInspectionType('dropoff')}
                  className={`py-3 rounded-xl font-semibold text-xs tracking-wider uppercase border transition-all ${
                    inspectionType === 'dropoff'
                      ? 'bg-[#C5A880] text-black border-transparent'
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                  }`}
                >
                  Dropoff
                </button>
              </div>
            </div>
          </div>

          {/* Snapshots Dashboard List */}
          <div className="p-6 rounded-2xl luxury-glass border border-white/5 space-y-4">
            <h2 className="text-lg font-bold tracking-wide text-white border-b border-white/10 pb-3 flex items-center gap-2">
              <span className="w-1.5 h-4 bg-[#C5A880] rounded"></span>
              Perspective Stepper
            </h2>
            
            <div className="grid grid-cols-2 gap-3">
              {ANGLES.map((angle) => {
                const isCaptured = images[angle] !== null;
                const isActive = currentAngle === angle;
                return (
                  <button
                    key={angle}
                    onClick={() => setCurrentAngle(angle)}
                    className={`relative p-3.5 rounded-xl border flex flex-col text-left transition-all ${
                      isActive
                        ? 'bg-[#C5A880]/10 border-[#C5A880] ring-1 ring-[#C5A880]'
                        : isCaptured
                        ? 'bg-black/30 border-[#C5A880]/30 text-gray-300'
                        : 'bg-white/5 border-white/5 text-gray-500 hover:bg-white/10'
                    }`}
                  >
                    {/* Perspective thumbnail preview */}
                    {isCaptured ? (
                      <div className="absolute right-2 top-2 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                    ) : null}
                    
                    <span className="text-[10px] uppercase font-bold tracking-wider text-[#C5A880]">
                      {isCaptured ? 'Captured' : 'Pending'}
                    </span>
                    <span className="text-sm font-bold capitalize mt-1 text-white">
                      {angle} Angle
                    </span>

                    {isCaptured && (
                      <div className="mt-2.5 w-full aspect-[4/3] rounded-lg overflow-hidden border border-white/10 bg-black">
                        <img src={images[angle]} alt={`${angle} preview`} className="w-full h-full object-cover" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Panel: Viewfinder Camera Feed & Submission Actions */}
        <div className="lg:col-span-7 flex flex-col gap-6 items-center">
          {/* Active Viewfinder Container */}
          <div className="w-full flex flex-col items-center">
            <div className="mb-3 text-center">
              <span className="text-xs font-semibold tracking-widest text-[#C5A880] uppercase">
                Active Viewfinder
              </span>
              <h3 className="text-xl font-bold tracking-wide capitalize mt-0.5">
                Focusing {currentAngle} Frame
              </h3>
            </div>

            <CameraViewfinder
              currentAngle={currentAngle}
              onCapture={handleCapture}
            />
          </div>

          {/* Submit Action Block */}
          <div className="w-full p-6 rounded-2xl luxury-glass border border-white/5 flex flex-col items-center gap-4 text-center">
            {submitResult && (
              <div className={`p-4 rounded-xl border w-full text-sm animate-fadeIn ${
                submitResult.success
                  ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-950/40 border-red-500/30 text-red-300'
              }`}>
                <div className="font-bold mb-1 flex items-center justify-center gap-1.5">
                  {submitResult.success ? (
                    <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  )}
                  {submitResult.success ? 'Upload Complete' : 'Submission Rejected'}
                </div>
                <p className="text-xs text-luxury-textMuted leading-relaxed">{submitResult.message}</p>
                {submitResult.id && (
                  <div className="mt-2 text-[10px] font-mono select-all bg-black/30 py-1 px-2 rounded tracking-wider text-[#C5A880]">
                    ID: {submitResult.id}
                  </div>
                )}
              </div>
            )}

            <p className="text-xs text-luxury-textMuted max-w-sm">
              Upon submittal, the images are parsed, stored as a pending inspection, and processed for damage bounding boxes.
            </p>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !isAllCaptured}
              className={`w-full max-w-md py-4 rounded-xl font-bold tracking-wider uppercase transition-all transform active:scale-98 text-sm ${
                isAllCaptured && !isSubmitting
                  ? 'gold-gradient-bg text-black hover:brightness-110 shadow-lg shadow-[#C5A880]/15'
                  : 'bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed'
              }`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="w-4 h-4 rounded-full border-2 border-t-transparent border-black animate-spin"></div>
                  <span>Uploading Inspection Data...</span>
                </div>
              ) : (
                <span>Submit Complete Inspection</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VehicleCapture;
