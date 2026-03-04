import React, { useState, useEffect } from 'react';
import { Shield, Plus, Package, User, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export const ArmsDashboard: React.FC = () => {
  const [arms, setArms] = useState<any[]>([]);
  const [staff, setStaff] = useState<any[]>([]);
  const [showIssueForm, setShowIssueForm] = useState(false);
  const [formData, setFormData] = useState({ inventory_id: '', staff_id: '', quantity: 1 });

  useEffect(() => {
    fetchArms();
    fetchStaff();
  }, []);

  const fetchArms = async () => {
    const res = await fetch('/api/arms', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setArms(data);
  };

  const fetchStaff = async () => {
    const res = await fetch('/api/staff', {
      headers: { Authorization: `Bearer ${localStorage.getItem('ops_token')}` }
    });
    const data = await res.json();
    setStaff(data);
  };

  const handleIssue = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/arms/issue', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify(formData)
    });
    
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Failed to issue arms');
      return;
    }

    setShowIssueForm(false);
    fetchArms();
  };

  const handleReturn = async (issuanceId: number) => {
    await fetch('/api/arms/return', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${localStorage.getItem('ops_token')}`
      },
      body: JSON.stringify({ issuance_id: issuanceId })
    });
    fetchArms();
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Armoury Management</h2>
        <button onClick={() => setShowIssueForm(true)} className="btn-primary">
          <Plus size={20} /> Issue Arms
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel p-6">
          <p className="text-gray-400 text-sm font-medium mb-1">Total Weapons</p>
          <h3 className="text-3xl font-bold">{arms.length}</h3>
        </div>
        <div className="glass-panel p-6">
          <p className="text-gray-400 text-sm font-medium mb-1">Currently Issued</p>
          <h3 className="text-3xl font-bold text-ops-pending">{arms.filter(a => a.status === 'Issued').length}</h3>
        </div>
        <div className="glass-panel p-6">
          <p className="text-gray-400 text-sm font-medium mb-1">Available</p>
          <h3 className="text-3xl font-bold text-ops-accent">{arms.filter(a => a.status === 'Available').length}</h3>
        </div>
      </div>

      {showIssueForm && (
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel p-6">
          <form onSubmit={handleIssue} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Weapon</label>
              <select 
                className="input-field"
                value={formData.inventory_id}
                onChange={e => setFormData({...formData, inventory_id: e.target.value})}
                required
              >
                <option value="">Select Weapon</option>
                {arms.filter(a => a.status === 'Available').map(a => (
                  <option key={a.id} value={a.id}>{a.weapon_type} ({a.serial_number})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Staff Member</label>
              <select 
                className="input-field" 
                value={formData.staff_id}
                onChange={e => setFormData({...formData, staff_id: e.target.value})}
                required
              >
                <option value="">Select Staff</option>
                {staff.filter(s => s.status === 'Active').map(s => (
                  <option key={s.id} value={s.id}>{s.full_name} ({s.service_number})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Quantity</label>
              <input 
                type="number"
                className="input-field" 
                value={formData.quantity}
                onChange={e => setFormData({...formData, quantity: parseInt(e.target.value)})}
                required
              />
            </div>
            <div className="md:col-span-3 flex justify-end gap-3">
              <button type="button" onClick={() => setShowIssueForm(false)} className="px-4 py-2 text-gray-400">Cancel</button>
              <button type="submit" className="btn-primary">Confirm Issuance</button>
            </div>
          </form>
        </motion.div>
      )}

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-ops-bg border-b border-ops-border">
            <tr>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Serial Number</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Weapon Type</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Status</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ops-border">
            {arms.map((a: any) => (
              <tr key={a.id} className="hover:bg-ops-border/20 transition-all">
                <td className="px-6 py-4 font-mono text-sm text-ops-accent">{a.serial_number}</td>
                <td className="px-6 py-4 text-sm">{a.weapon_type}</td>
                <td className="px-6 py-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold ${
                    a.status === 'Issued' ? 'bg-ops-pending/20 text-ops-pending' : 'bg-ops-accent/20 text-ops-accent'
                  }`}>
                    {a.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  {a.status === 'Issued' && a.active_issuance_id && (
                    <button 
                      onClick={() => handleReturn(a.active_issuance_id)}
                      className="text-[10px] font-bold text-ops-accent border border-ops-accent/30 px-2 py-1 rounded hover:bg-ops-accent/10 transition-all uppercase"
                    >
                      Return
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
