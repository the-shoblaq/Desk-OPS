import React, { useState, useEffect } from 'react';
import { AlertTriangle, Move, Shield, UserCheck, BookOpen, Clock, Users, Bell, Map as MapIcon, Send } from 'lucide-react';
import { IncidentHeatmap } from './components/IncidentHeatmap';

const StatCard = ({ label, value, icon: Icon, colorClass }: any) => (
  <div className="glass-panel p-6 flex items-center justify-between">
    <div>
      <p className="text-gray-400 text-sm font-medium mb-1">{label}</p>
      <h3 className="text-3xl font-bold">{value}</h3>
    </div>
    <div className={`p-3 rounded-xl ${colorClass}`}>
      <Icon size={24} />
    </div>
  </div>
);

export const DashboardPage: React.FC<{ stats: any }> = ({ stats }) => {
  const [heatmapData, setHeatmapData] = useState([]);

  useEffect(() => {
    fetch('/api/incidents/heatmap', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    }).then(r => r.json()).then(setHeatmapData);
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Active Incidents" value={stats.activeIncidents || 0} icon={AlertTriangle} colorClass="bg-ops-critical/20 text-ops-critical" />
        <StatCard label="Officers Deployed" value={stats.activeMovements || 0} icon={Move} colorClass="bg-blue-500/20 text-blue-400" />
        <StatCard label="Arms Issued" value={stats.armsIssued || 0} icon={Shield} colorClass="bg-ops-pending/20 text-ops-pending" />
        <StatCard label="Pending Dispatches" value={stats.pendingDispatches || 0} icon={Send} colorClass="bg-ops-accent/20 text-ops-accent" />
      </div>

      <IncidentHeatmap data={heatmapData} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <BookOpen size={20} className="text-ops-accent" />
              Recent OB Entries
            </h3>
            <button className="text-ops-accent text-sm hover:underline">View All</button>
          </div>
          <div className="space-y-4">
            {stats.recentOB?.map((entry: any) => (
              <div key={entry.id} className="border-l-2 border-ops-border pl-4 py-2 hover:bg-ops-border/30 transition-all rounded-r-lg">
                <div className="flex justify-between items-start mb-1">
                  <span className="text-xs font-mono text-gray-500">{entry.entry_id}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                    entry.status === 'Sensitive' ? 'bg-ops-pending/20 text-ops-pending' : 
                    entry.status === 'Classified' ? 'bg-ops-critical/20 text-ops-critical' :
                    entry.status === 'Dispatched' ? 'bg-ops-accent text-white' :
                    'bg-ops-accent/20 text-ops-accent'
                  }`}>
                    {entry.status}
                  </span>
                </div>
                <p className="text-sm line-clamp-2">{entry.narration}</p>
                <div className="flex items-center gap-4 mt-2 text-[10px] text-gray-500">
                  <span className="flex items-center gap-1"><Clock size={10} /> {new Date(entry.created_at).toLocaleTimeString()}</span>
                  <span className="flex items-center gap-1"><Users size={10} /> Desk Writer 01</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Bell size={20} className="text-ops-critical" />
            Critical Alerts
          </h3>
          <div className="space-y-4">
            <div className="p-3 bg-ops-critical/10 border border-ops-critical/20 rounded-lg">
              <p className="text-xs font-bold text-ops-critical mb-1 uppercase">Overdue Movement</p>
              <p className="text-sm">Patrol Team B (Vehicle: LAG-445) overdue by 45 mins.</p>
            </div>
            <div className="p-3 bg-ops-pending/10 border border-ops-pending/20 rounded-lg">
              <p className="text-xs font-bold text-ops-pending mb-1 uppercase">Arms Discrepancy</p>
              <p className="text-sm">Serial #AK47-992 returned with missing magazine.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
