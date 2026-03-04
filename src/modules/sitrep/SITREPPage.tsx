import React, { useState, useEffect } from 'react';
import { FileText, Download, Clock, AlertTriangle, Move, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export const SITREPPage: React.FC = () => {
  const [period, setPeriod] = useState('daily');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchSitrep();
  }, [period]);

  const fetchSitrep = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/sitrep/data?period=${period}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
      });
      const result = await res.json();
      setData(result);
    } catch (err) {
      console.error('Failed to fetch SITREP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Situation Reports (SITREPs)</h2>
        <div className="flex gap-2 bg-ops-card p-1 rounded-lg border border-ops-border">
          {['hourly', 'daily', 'weekly'].map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-4 py-1.5 text-xs font-bold uppercase rounded-md transition-all ${
                period === p ? 'bg-ops-accent text-white' : 'text-gray-500 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-64 flex items-center justify-center text-gray-500">Compiling operational data...</div>
      ) : data ? (
        <div className="space-y-6">
          <div className="glass-panel p-8">
            <div className="flex justify-between items-start mb-8 border-b border-ops-border pb-6">
              <div>
                <h3 className="text-2xl font-bold uppercase tracking-tight">{period} Operational Brief</h3>
                <p className="text-sm text-gray-500">Generated at: {new Date(data.generatedAt).toLocaleString()}</p>
              </div>
              <button className="btn-primary">
                <Download size={18} /> Export PDF
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="space-y-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <AlertTriangle size={14} className="text-ops-critical" />
                  Incident Summary
                </h4>
                <div className="space-y-3">
                  {data.incidents.length > 0 ? data.incidents.map((i: any) => (
                    <div key={i.threat_level} className="flex justify-between items-center p-3 bg-ops-bg rounded-lg">
                      <span className="text-sm font-medium">{i.threat_level} Priority</span>
                      <span className="font-bold text-ops-accent">{i.count}</span>
                    </div>
                  )) : <p className="text-sm text-gray-500 italic">No incidents recorded in this period.</p>}
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Move size={14} className="text-blue-400" />
                  Movement & Deployment
                </h4>
                <div className="p-6 bg-ops-bg rounded-lg text-center">
                  <p className="text-4xl font-bold mb-1">{data.movementsCount}</p>
                  <p className="text-xs text-gray-500 uppercase">Total Deployments</p>
                </div>
              </div>

              <div className="space-y-6">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                  <Shield size={14} className="text-ops-pending" />
                  Resource Status
                </h4>
                <div className="p-6 bg-ops-bg rounded-lg text-center">
                  <p className="text-4xl font-bold mb-1">{data.armsIssuedCount}</p>
                  <p className="text-xs text-gray-500 uppercase">Arms Issued</p>
                </div>
              </div>
            </div>

            <div className="mt-12 space-y-6">
              <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest">VIP Presence & Arrivals</h4>
              <div className="glass-panel overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-ops-bg border-b border-ops-border">
                    <tr>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Officer</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Rank</th>
                      <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ops-border">
                    {data.vips.length > 0 ? data.vips.map((v: any, idx: number) => (
                      <tr key={idx}>
                        <td className="px-6 py-4 text-sm font-medium">{v.officer_name}</td>
                        <td className="px-6 py-4 text-sm">{v.rank}</td>
                        <td className="px-6 py-4 text-sm text-gray-400">{v.purpose}</td>
                      </tr>
                    )) : (
                      <tr>
                        <td colSpan={3} className="px-6 py-8 text-center text-sm text-gray-500 italic">No VIP activity recorded.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
