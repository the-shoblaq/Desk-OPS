import React, { useState, useEffect } from 'react';
import { Plus, Clock, UserCheck, LogOut, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export const VIPPage: React.FC = () => {
  const [vips, setVips] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ officer_name: '', rank: '', purpose: '' });

  useEffect(() => {
    fetchVIPs();
  }, []);

  const fetchVIPs = async () => {
    const res = await fetch('/api/vip', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setVips(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/vip', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    setFormData({ officer_name: '', rank: '', purpose: '' });
    fetchVIPs();
  };

  const handleDepart = async (id: number) => {
    await fetch(`/api/vip/depart/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    fetchVIPs();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">VIP Arrivals</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> Log VIP Arrival
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Officer Name</label>
              <input 
                className="input-field" 
                value={formData.officer_name}
                onChange={e => setFormData({...formData, officer_name: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Rank</label>
              <input 
                className="input-field" 
                value={formData.rank}
                onChange={e => setFormData({...formData, rank: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Purpose of Visit</label>
              <input 
                className="input-field" 
                value={formData.purpose}
                onChange={e => setFormData({...formData, purpose: e.target.value})}
                required
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Log Arrival</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vips.map((v: any) => (
          <div key={v.id} className={`glass-panel p-6 border-l-4 ${v.status === 'Departed' ? 'border-gray-600' : 'border-ops-accent'}`}>
            <div className="flex justify-between items-start mb-4">
              <div>
                <h4 className="font-bold text-lg">{v.officer_name}</h4>
                <p className="text-xs text-ops-accent font-bold uppercase">{v.rank}</p>
              </div>
              <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                v.status === 'Departed' ? 'bg-gray-500/20 text-gray-400' : 'bg-ops-accent/20 text-ops-accent'
              }`}>
                {v.status}
              </span>
            </div>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2"><Shield size={14} /> {v.purpose}</div>
              <div className="flex items-center gap-2"><Clock size={14} /> Arrived: {new Date(v.arrival_time).toLocaleTimeString()}</div>
              {v.departure_time && <div className="flex items-center gap-2 text-ops-critical"><LogOut size={14} /> Departed: {new Date(v.departure_time).toLocaleTimeString()}</div>}
            </div>
            {v.status === 'On-Site' && (
              <button 
                onClick={() => handleDepart(v.id)}
                className="mt-4 w-full py-2 bg-ops-critical/10 hover:bg-ops-critical/20 text-ops-critical text-xs font-bold rounded uppercase transition-all flex items-center justify-center gap-2"
              >
                <LogOut size={14} /> Log Departure
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
