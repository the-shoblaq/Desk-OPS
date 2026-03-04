import React, { useState, useEffect } from 'react';
import { Search, Clock, Bell, Shield } from 'lucide-react';
import { api } from '../../services/api';

export const Topbar: React.FC = () => {
  const [activeShift, setActiveShift] = useState<any>(null);

  useEffect(() => {
    const fetchActiveShift = async () => {
      try {
        const shifts = await api.get<any[]>('/api/shifts');
        const active = shifts.find((s: any) => s.status === 'Active');
        setActiveShift(active);
      } catch (e) {}
    };
    fetchActiveShift();
    const interval = setInterval(fetchActiveShift, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-ops-border flex items-center justify-between px-8 bg-ops-card/50 backdrop-blur-md sticky top-0 z-10">
      <div className="flex items-center gap-4 flex-1">
        <div className="relative w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
          <input type="text" placeholder="Search entries, officers, serial numbers..." className="input-field pl-10 h-10 text-sm" />
        </div>
        {activeShift && (
          <div className="flex items-center gap-2 px-3 py-1 bg-ops-accent/10 border border-ops-accent/30 rounded-full">
            <Shield size={12} className="text-ops-accent" />
            <span className="text-[10px] font-bold text-ops-accent uppercase tracking-wider">
              {activeShift.type} Shift Active
            </span>
          </div>
        )}
      </div>
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
          <Clock size={14} />
          {new Date().toLocaleTimeString()}
        </div>
        <button className="relative p-2 text-gray-400 hover:text-white transition-all">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-ops-critical rounded-full border-2 border-ops-bg"></span>
        </button>
      </div>
    </header>
  );
};
