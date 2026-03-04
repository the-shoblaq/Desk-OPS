import React, { useState, useEffect } from 'react';
import { Users, Plus, User, Phone, Shield, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export const VisitorPage: React.FC = () => {
  const [visitors, setVisitors] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', phone: '', id_number: '', escort_officer: '', is_blacklisted: false });

  useEffect(() => {
    fetchVisitors();
  }, []);

  const fetchVisitors = async () => {
    const res = await fetch('/api/visitors', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setVisitors(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/visitors', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    setFormData({ full_name: '', phone: '', id_number: '', escort_officer: '', is_blacklisted: false });
    fetchVisitors();
  };

  const toggleBlacklist = async (id: number, currentStatus: number) => {
    await fetch(`/api/visitors/blacklist/${id}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify({ is_blacklisted: !currentStatus })
    });
    fetchVisitors();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Visitor Management</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> Register Visitor
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Full Name</label>
              <input 
                className="input-field" 
                value={formData.full_name}
                onChange={e => setFormData({...formData, full_name: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Phone Number</label>
              <input 
                className="input-field" 
                value={formData.phone}
                onChange={e => setFormData({...formData, phone: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">ID Number</label>
              <input 
                className="input-field" 
                value={formData.id_number}
                onChange={e => setFormData({...formData, id_number: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Escort Officer</label>
              <input 
                className="input-field" 
                value={formData.escort_officer}
                onChange={e => setFormData({...formData, escort_officer: e.target.value})}
              />
            </div>
            <div className="flex items-center gap-2">
              <input 
                type="checkbox" 
                id="is_blacklisted"
                checked={formData.is_blacklisted}
                onChange={e => setFormData({...formData, is_blacklisted: e.target.checked})}
                className="w-4 h-4 rounded border-ops-border bg-ops-bg text-ops-critical focus:ring-ops-critical"
              />
              <label htmlFor="is_blacklisted" className="text-xs font-bold text-ops-critical uppercase cursor-pointer">Flag as Blacklisted</label>
            </div>
            <div className="md:col-span-2 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Issue Pass</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visitors.map((v: any) => (
          <div key={v.id} className={`glass-panel p-6 relative overflow-hidden border-t-2 ${v.is_blacklisted ? 'border-ops-critical' : 'border-ops-accent'}`}>
            {v.is_blacklisted === 1 && (
              <div className="absolute top-0 right-0 bg-ops-critical text-white text-[8px] font-bold px-2 py-1 uppercase">Blacklisted</div>
            )}
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-ops-border rounded-full flex items-center justify-center">
                <User size={24} className={v.is_blacklisted ? 'text-ops-critical' : 'text-gray-400'} />
              </div>
              <div>
                <h4 className="font-bold">{v.full_name}</h4>
                <p className="text-xs text-gray-500">{v.phone}</p>
              </div>
            </div>
            <div className="space-y-2 text-xs text-gray-400">
              <div className="flex items-center gap-2"><Shield size={12} /> Escort: {v.escort_officer || 'Unassigned'}</div>
              <div className="flex items-center gap-2"><Clock size={12} /> In: {new Date(v.entry_time).toLocaleTimeString()}</div>
            </div>
            <button 
              onClick={() => toggleBlacklist(v.id, v.is_blacklisted)}
              className={`mt-4 w-full py-2 text-[10px] font-bold rounded uppercase transition-all ${
                v.is_blacklisted ? 'bg-ops-accent/10 text-ops-accent hover:bg-ops-accent/20' : 'bg-ops-critical/10 text-ops-critical hover:bg-ops-critical/20'
              }`}
            >
              {v.is_blacklisted ? 'Remove from Blacklist' : 'Add to Blacklist'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
