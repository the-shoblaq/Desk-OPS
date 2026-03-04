import React, { useState, useEffect } from 'react';
import { Plus, Clock, MapPin, Shield, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';

export const MovementPage: React.FC = () => {
  const [movements, setMovements] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ officer_name: '', vehicle_id: '', destination: '' });

  useEffect(() => {
    fetchMovements();
  }, []);

  const fetchMovements = async () => {
    const res = await fetch('/api/movements', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setMovements(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/movements', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    fetchMovements();
  };

  const handleReturn = async (id: number) => {
    await fetch(`/api/movements/return/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    fetchMovements();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Movement Tracking</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> Log Movement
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
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Vehicle ID</label>
              <input 
                className="input-field" 
                value={formData.vehicle_id}
                onChange={e => setFormData({...formData, vehicle_id: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Destination</label>
              <input 
                className="input-field" 
                value={formData.destination}
                onChange={e => setFormData({...formData, destination: e.target.value})}
                required
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Authorize Movement</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {movements.map((m: any) => (
          <div key={m.id} className="glass-panel p-6 border-l-4 border-ops-accent">
            <div className="flex justify-between items-start mb-4">
              <h4 className="font-bold text-lg">{m.officer_name}</h4>
              <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                m.status === 'Overdue' ? 'bg-ops-critical/20 text-ops-critical' : 
                m.status === 'Returned' ? 'bg-green-500/20 text-green-400' : 'bg-ops-accent/20 text-ops-accent'
              }`}>
                {m.status}
              </span>
            </div>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center gap-2"><MapPin size={14} /> {m.destination}</div>
              <div className="flex items-center gap-2"><Shield size={14} /> {m.vehicle_id || 'Foot Patrol'}</div>
              <div className="flex items-center gap-2"><Clock size={14} /> Out: {new Date(m.time_out).toLocaleTimeString()}</div>
              {m.time_in && <div className="flex items-center gap-2 text-green-400"><Clock size={14} /> In: {new Date(m.time_in).toLocaleTimeString()}</div>}
            </div>
            {m.status === 'Active' && (
              <button 
                onClick={() => handleReturn(m.id)}
                className="mt-4 w-full py-2 bg-ops-accent/10 hover:bg-ops-accent/20 text-ops-accent text-xs font-bold rounded uppercase transition-all"
              >
                Mark Returned
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
