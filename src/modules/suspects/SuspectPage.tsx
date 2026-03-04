import React, { useState, useEffect } from 'react';
import { Plus, Clock, User, Shield, AlertTriangle, Coffee, Eye, FileText } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SuspectPage: React.FC = () => {
  const [suspects, setSuspects] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedSuspect, setSelectedSuspect] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [showLogForm, setShowLogForm] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', alias: '', gender: 'Male', age: '', offense: '', cell_number: '' });
  const [logFormData, setLogFormData] = useState({ log_type: 'Feeding', details: '' });

  useEffect(() => {
    fetchSuspects();
  }, []);

  const fetchSuspects = async () => {
    const res = await fetch('/api/suspects', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setSuspects(data);
  };

  const fetchLogs = async (id: number) => {
    const res = await fetch(`/api/suspects/${id}/logs`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setLogs(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/suspects', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(formData)
    });
    setShowForm(false);
    setFormData({ full_name: '', alias: '', gender: 'Male', age: '', offense: '', cell_number: '' });
    fetchSuspects();
  };

  const handleLogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch(`/api/suspects/${selectedSuspect.id}/logs`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(logFormData)
    });
    setShowLogForm(false);
    setLogFormData({ log_type: 'Feeding', details: '' });
    fetchLogs(selectedSuspect.id);
  };

  const updateStatus = async (id: number, status: string) => {
    await fetch(`/api/suspects/${id}/status`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify({ status })
    });
    fetchSuspects();
    if (selectedSuspect?.id === id) {
      setSelectedSuspect({...selectedSuspect, status});
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Suspect Handling</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> Register Suspect
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Alias</label>
              <input 
                className="input-field" 
                value={formData.alias}
                onChange={e => setFormData({...formData, alias: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Gender</label>
              <select 
                className="input-field"
                value={formData.gender}
                onChange={e => setFormData({...formData, gender: e.target.value})}
              >
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Age</label>
              <input 
                type="number"
                className="input-field" 
                value={formData.age}
                onChange={e => setFormData({...formData, age: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Offense</label>
              <input 
                className="input-field" 
                value={formData.offense}
                onChange={e => setFormData({...formData, offense: e.target.value})}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Cell Number</label>
              <input 
                className="input-field" 
                value={formData.cell_number}
                onChange={e => setFormData({...formData, cell_number: e.target.value})}
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3">
              <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Register Suspect</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Suspect List</h3>
          <div className="space-y-3">
            {suspects.map((s: any) => (
              <div 
                key={s.id} 
                onClick={() => { setSelectedSuspect(s); fetchLogs(s.id); }}
                className={`glass-panel p-4 cursor-pointer transition-all border-l-4 ${
                  selectedSuspect?.id === s.id ? 'border-ops-accent bg-ops-accent/5' : 'border-transparent hover:border-ops-border'
                }`}
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-bold">{s.full_name}</h4>
                  <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase font-bold ${
                    s.status === 'In Custody' ? 'bg-ops-accent/20 text-ops-accent' : 'bg-gray-500/20 text-gray-400'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">{s.offense}</p>
                <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
                  <span className="flex items-center gap-1"><Shield size={10} /> Cell: {s.cell_number || 'N/A'}</span>
                  <span className="flex items-center gap-1"><Clock size={10} /> {new Date(s.detention_date).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <AnimatePresence mode="wait">
            {selectedSuspect ? (
              <motion.div 
                key={selectedSuspect.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="glass-panel p-6 min-h-[500px]"
              >
                <div className="flex justify-between items-start mb-8 pb-6 border-b border-ops-border">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-ops-border rounded-xl flex items-center justify-center">
                      <User size={32} className="text-gray-400" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{selectedSuspect.full_name}</h3>
                      <p className="text-ops-accent font-mono text-sm">AKA: {selectedSuspect.alias || 'None'}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <select 
                      className="bg-ops-bg border border-ops-border text-xs rounded px-2 py-1 outline-none"
                      value={selectedSuspect.status}
                      onChange={(e) => updateStatus(selectedSuspect.id, e.target.value)}
                    >
                      <option>In Custody</option>
                      <option>Released</option>
                      <option>Transferred</option>
                      <option>Deceased</option>
                    </select>
                    <button onClick={() => setShowLogForm(true)} className="btn-primary py-1.5 text-xs">
                      <Plus size={14} /> Add Log Entry
                    </button>
                  </div>
                </div>

                {showLogForm && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mb-8 bg-ops-border/20 p-4 rounded-lg">
                    <form onSubmit={handleLogSubmit} className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Log Type</label>
                          <select 
                            className="input-field py-1 text-sm"
                            value={logFormData.log_type}
                            onChange={e => setLogFormData({...logFormData, log_type: e.target.value})}
                          >
                            <option>Feeding</option>
                            <option>Visit</option>
                            <option>Medical</option>
                            <option>Statement</option>
                            <option>Court Appearance</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-400 mb-1 uppercase">Details</label>
                          <input 
                            className="input-field py-1 text-sm"
                            value={logFormData.details}
                            onChange={e => setLogFormData({...logFormData, details: e.target.value})}
                            placeholder="e.g. Breakfast served, Visited by Lawyer"
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button type="button" onClick={() => setShowLogForm(false)} className="text-xs text-gray-500">Cancel</button>
                        <button type="submit" className="bg-ops-accent text-white px-3 py-1 rounded text-xs font-bold">Save Log</button>
                      </div>
                    </form>
                  </motion.div>
                )}

                <div className="space-y-6">
                  <h4 className="text-sm font-bold flex items-center gap-2">
                    <FileText size={16} className="text-ops-accent" />
                    Operational Logs
                  </h4>
                  <div className="space-y-4">
                    {logs.map((log: any) => (
                      <div key={log.id} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            log.log_type === 'Feeding' ? 'bg-blue-500/20 text-blue-400' :
                            log.log_type === 'Visit' ? 'bg-ops-accent/20 text-ops-accent' :
                            log.log_type === 'Medical' ? 'bg-ops-critical/20 text-ops-critical' : 'bg-gray-500/20 text-gray-400'
                          }`}>
                            {log.log_type === 'Feeding' ? <Coffee size={14} /> : 
                             log.log_type === 'Visit' ? <Eye size={14} /> : <FileText size={14} />}
                          </div>
                          <div className="w-px flex-1 bg-ops-border my-1"></div>
                        </div>
                        <div className="flex-1 pb-4">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-xs font-bold uppercase">{log.log_type}</span>
                            <span className="text-[10px] text-gray-500">{new Date(log.timestamp).toLocaleString()}</span>
                          </div>
                          <p className="text-sm text-gray-300">{log.details}</p>
                        </div>
                      </div>
                    ))}
                    {logs.length === 0 && (
                      <div className="text-center py-10 text-gray-500 italic text-sm">
                        No logs recorded for this suspect yet.
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="glass-panel p-6 flex flex-col items-center justify-center min-h-[500px] text-gray-500">
                <AlertTriangle size={48} className="mb-4 opacity-20" />
                <p>Select a suspect from the list to view details and logs.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
