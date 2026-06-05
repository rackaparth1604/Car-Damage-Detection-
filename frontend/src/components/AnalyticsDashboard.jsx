import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Car, ShieldCheck, AlertTriangle, DollarSign } from 'lucide-react';
import { io } from 'socket.io-client';

const MetricCard = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="relative p-6 rounded-2xl luxury-glass border border-white/5 shadow-2xl flex flex-col gap-2 overflow-hidden group">
    <div
      className={`absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r ${color}`}
    ></div>
    <div className="flex items-center justify-between">
      <h3 className="text-xs font-bold tracking-wider uppercase text-luxury-textMuted">
        {title}
      </h3>
      <div className="p-2 rounded-xl bg-white/5">
        <Icon size={20} className="text-[#C5A880]" />
      </div>
    </div>
    <div className="flex flex-col mt-2">
      <span className="text-3xl font-black text-white tracking-tight">
        {value}
      </span>
      <span className="text-[10px] uppercase font-bold text-luxury-textMuted mt-1">
        {subtitle}
      </span>
    </div>
  </div>
);

const AnalyticsDashboard = () => {
  const [data, setData] = useState({
    totalActiveCars: 0,
    totalInspectionsToday: 0,
    damagesCaughtThisMonth: 0,
    moneySaved: 0,
    chartData: [],
    recentFeed: [],
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await fetch('/api/analytics', {
          // This requires requireAuth/requireAdmin on backend
          // We assume user is logged in if they are seeing this
          credentials: 'include',
        });
        if (response.ok) {
          const result = await response.json();
          setData(result.data);
        }
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();

    // Socket connection for live-updating the recent feed
    const socket = io('http://localhost:5000', {
      withCredentials: true, // Needed for JWT HTTP-only cookie
      reconnection: true,
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    socket.on('inspection_completed', (newInspection) => {
      setData((prev) => {
        // Only update feed if it's a new inspection
        const exists = prev.recentFeed.some((i) => i._id === newInspection._id);
        if (exists) return prev;
        
        return {
          ...prev,
          recentFeed: [newInspection, ...prev.recentFeed].slice(0, 10),
        };
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  if (loading) {
    return (
      <div className="w-full h-full flex items-center justify-center text-luxury-textMuted font-bold uppercase tracking-widest text-sm">
        Loading Analytics...
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-6 py-8 flex flex-col gap-8">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Active Cars"
          value={data.totalActiveCars}
          subtitle="Currently in fleet"
          icon={Car}
          color="from-blue-600 to-blue-400"
        />
        <MetricCard
          title="Inspections Today"
          value={data.totalInspectionsToday}
          subtitle="Processed in last 24h"
          icon={ShieldCheck}
          color="from-emerald-600 to-emerald-400"
        />
        <MetricCard
          title="Damages Caught"
          value={data.damagesCaughtThisMonth}
          subtitle="This Month"
          icon={AlertTriangle}
          color="from-amber-600 to-amber-400"
        />
        <MetricCard
          title="Money Saved"
          value={`$${data.moneySaved.toLocaleString()}`}
          subtitle="Estimated Repair Costs"
          icon={DollarSign}
          color="from-purple-600 to-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Section */}
        <div className="col-span-1 lg:col-span-2 p-6 rounded-2xl luxury-glass border border-white/5 shadow-2xl flex flex-col gap-6">
          <div className="flex flex-col">
            <h2 className="text-sm font-bold tracking-wider uppercase text-[#C5A880]">
              Inspections Volume
            </h2>
            <span className="text-xs font-semibold text-luxury-textMuted">
              Last 7 Days
            </span>
          </div>
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" vertical={false} />
                <XAxis
                  dataKey="date"
                  stroke="#ffffff40"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#ffffff40"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{
                    backgroundColor: '#121216',
                    borderColor: '#ffffff10',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                  itemStyle={{ color: '#C5A880', fontWeight: 'bold' }}
                />
                <Bar
                  dataKey="inspections"
                  fill="#C5A880"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Live Feed Section */}
        <div className="col-span-1 p-6 rounded-2xl luxury-glass border border-white/5 shadow-2xl flex flex-col gap-6 overflow-hidden">
          <div className="flex flex-col">
            <h2 className="text-sm font-bold tracking-wider uppercase text-[#C5A880] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Handover Feed
            </h2>
            <span className="text-xs font-semibold text-luxury-textMuted">
              Real-time inspection stream
            </span>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto max-h-[300px] pr-2">
            {data.recentFeed.map((inspection) => (
              <div
                key={inspection._id}
                className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5"
              >
                <div className="flex flex-col">
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    {inspection.vehicleId?.plateNumber || 'UNKNOWN'}
                  </span>
                  <span className="text-[10px] font-bold text-luxury-textMuted uppercase">
                    {inspection.type}
                  </span>
                </div>
                <div className="flex flex-col items-end">
                  <span
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded ${
                      inspection.status === 'completed'
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-amber-500/20 text-amber-400'
                    }`}
                  >
                    {inspection.status}
                  </span>
                  <span className="text-[9px] text-luxury-textMuted mt-1">
                    {new Date(inspection.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              </div>
            ))}
            {data.recentFeed.length === 0 && (
              <div className="text-center text-xs font-bold text-luxury-textMuted py-8">
                No recent inspections.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
