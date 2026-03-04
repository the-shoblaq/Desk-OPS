import React, { useState, useEffect } from 'react';
import { Plus, AlertTriangle, MapPin, Clock, Shield } from 'lucide-react';
import { motion } from 'motion/react';

export const IncidentPage: React.FC = () => {
  const [incidents, setIncidents] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ 
    category: 'Crime', 
    threat_level: 'Low', 
    location: '', 
    description: '',
    latitude: '',
    longitude: ''
  });

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    const res = await fetch('/api/incidents', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setIncidents(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/incidents', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify({
        ...formData,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null
      })
    });
    setShowForm(false);
    fetchIncidents();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Incident Reporting</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> Log Incident
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Category</label>
                <select 
                  className="input-field"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option>Crime</option>
                  <option>Accident</option>
                  <option>Civil Unrest</option>
                  <option>Terrorism</option>
                  <option>Natural Disaster</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Threat Level</label>
                <select 
                  className="input-field"
                  value={formData.threat_level}
                  onChange={e => setFormData({...formData, threat_level: e.target.value})}
                >
                  <option>Low</option>
                  <option>Medium</option>
                  <option>High</option>
                  <option>Critical</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Location Description</label>
                <input 
                  className="input-field" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Latitude (GIS)</label>
                <input 
                  type="number" step="any"
                  className="input-field" 
                  value={formData.latitude}
                  onChange={e => setFormData({...formData, latitude: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Longitude (GIS)</label>
                <input 
                  type="number" step="any"
                  className="input-field" 
                  value={formData.longitude}
                  onChange={e => setFormData({...formData, longitude: e.target.value})}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Narrative</label>
              <textarea 
                className="input-field h-24" 
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>
            <div className="flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Escalate Incident</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="space-y-4">
        {incidents.map((i: any) => (
          <div key={i.id} className="glass-panel p-6 flex flex-col md:flex-row gap-6 items-start">
            <div className={`p-4 rounded-xl shrink-0 ${
              i.threat_level === 'Critical' ? 'bg-ops-critical/20 text-ops-critical' :
              i.threat_level === 'High' ? 'bg-ops-pending/20 text-ops-pending' : 'bg-ops-accent/20 text-ops-accent'
            }`}>
              <AlertTriangle size={32} />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h4 className="text-lg font-bold">{i.category}</h4>
                  <p className="text-xs font-mono text-gray-500">{i.incident_id}</p>
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                  i.status === 'Closed' ? 'bg-gray-500/20 text-gray-400' : 'bg-ops-accent/20 text-ops-accent'
                }`}>
                  {i.status}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-4">{i.description}</p>
              <div className="flex flex-wrap gap-4 text-xs text-gray-500">
                <span className="flex items-center gap-1"><MapPin size={12} /> {i.location}</span>
                <span className="flex items-center gap-1"><Clock size={12} /> {new Date(i.created_at).toLocaleString()}</span>
                {i.latitude && <span className="flex items-center gap-1 text-ops-accent"><Shield size={12} /> GIS Tagged</span>}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
