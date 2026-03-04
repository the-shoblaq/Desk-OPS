import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Shield, User, Phone, Briefcase, CheckCircle, XCircle } from 'lucide-react';
import { api } from '../../services/api';

export const StaffPage: React.FC = () => {
  const [staff, setStaff] = useState<any[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [formData, setFormData] = useState({
    service_number: '',
    rank: '',
    full_name: '',
    gender: 'Male',
    unit: '',
    role: '',
    phone_number: '',
    status: 'Active',
    date_posted: '',
    clearance_level: 'Routine',
    command_id: localStorage.getItem('ops_command') || ''
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const data = await api.get('/api/staff');
      setStaff(data);
    } catch (error) {
      console.error('Failed to fetch staff:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingStaff) {
        await api.put(`/api/staff/${editingStaff.id}`, formData);
      } else {
        await api.post('/api/staff', formData);
      }
      setIsModalOpen(false);
      setEditingStaff(null);
      resetForm();
      fetchStaff();
    } catch (error) {
      console.error('Failed to save staff:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      service_number: '',
      rank: '',
      full_name: '',
      gender: 'Male',
      unit: '',
      role: '',
      phone_number: '',
      status: 'Active',
      date_posted: '',
      clearance_level: 'Routine',
      command_id: localStorage.getItem('ops_command') || ''
    });
  };

  const startEdit = (member: any) => {
    setEditingStaff(member);
    setFormData({
      service_number: member.service_number,
      rank: member.rank,
      full_name: member.full_name,
      gender: member.gender,
      unit: member.unit,
      role: member.role,
      phone_number: member.phone_number,
      status: member.status,
      date_posted: member.date_posted,
      clearance_level: member.clearance_level,
      command_id: member.command_id
    });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Staff Records</h2>
          <p className="text-gray-400 text-sm">Centralized registry of personnel serving within the command</p>
        </div>
        <button 
          onClick={() => { resetForm(); setEditingStaff(null); setIsModalOpen(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 transition-all font-bold"
        >
          <Plus size={20} />
          ADD STAFF RECORD
        </button>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-ops-border/50 text-[10px] uppercase tracking-wider text-gray-400">
              <th className="px-4 py-3">Service No / Rank</th>
              <th className="px-4 py-3">Full Name</th>
              <th className="px-4 py-3">Unit / Role</th>
              <th className="px-4 py-3">Clearance</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ops-border">
            {staff.map((member) => (
              <tr key={member.id} className="hover:bg-ops-border/20 transition-colors">
                <td className="px-4 py-4">
                  <div className="font-mono text-ops-accent text-xs">{member.service_number}</div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">{member.rank}</div>
                </td>
                <td className="px-4 py-4">
                  <div className="font-bold text-sm">{member.full_name}</div>
                  <div className="text-[10px] text-gray-500">{member.phone_number}</div>
                </td>
                <td className="px-4 py-4">
                  <div className="text-xs">{member.unit}</div>
                  <div className="text-[10px] text-gray-500 font-bold uppercase">{member.role}</div>
                </td>
                <td className="px-4 py-4">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                    member.clearance_level === 'Top Secret' ? 'bg-ops-critical/20 text-ops-critical' :
                    member.clearance_level === 'Classified' ? 'bg-ops-pending/20 text-ops-pending' :
                    'bg-ops-accent/20 text-ops-accent'
                  }`}>
                    {member.clearance_level}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-1.5">
                    {member.status === 'Active' ? (
                      <CheckCircle size={14} className="text-ops-accent" />
                    ) : (
                      <XCircle size={14} className="text-ops-critical" />
                    )}
                    <span className={`text-xs font-bold ${member.status === 'Active' ? 'text-ops-accent' : 'text-ops-critical'}`}>
                      {member.status}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-right">
                  <button 
                    onClick={() => startEdit(member)}
                    className="p-2 hover:bg-ops-accent/10 text-ops-accent rounded-lg transition-all"
                  >
                    <Edit2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-ops-border flex justify-between items-center sticky top-0 bg-ops-bg z-10">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Shield size={24} className="text-ops-accent" />
                {editingStaff ? 'Edit Staff Record' : 'New Staff Record'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white">
                <Plus size={24} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Service Number</label>
                  <input 
                    required
                    className="input-field"
                    value={formData.service_number}
                    onChange={e => setFormData({...formData, service_number: e.target.value})}
                    placeholder="e.g. SSS-12345"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Rank</label>
                  <input 
                    required
                    className="input-field"
                    value={formData.rank}
                    onChange={e => setFormData({...formData, rank: e.target.value})}
                    placeholder="e.g. SIO II"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Full Name</label>
                  <input 
                    required
                    className="input-field"
                    value={formData.full_name}
                    onChange={e => setFormData({...formData, full_name: e.target.value})}
                    placeholder="Enter full legal name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Gender</label>
                  <select 
                    className="input-field"
                    value={formData.gender}
                    onChange={e => setFormData({...formData, gender: e.target.value})}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Phone Number</label>
                  <input 
                    className="input-field"
                    value={formData.phone_number}
                    onChange={e => setFormData({...formData, phone_number: e.target.value})}
                    placeholder="+234..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Unit</label>
                  <input 
                    className="input-field"
                    value={formData.unit}
                    onChange={e => setFormData({...formData, unit: e.target.value})}
                    placeholder="e.g. Operations"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Role</label>
                  <input 
                    className="input-field"
                    value={formData.role}
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    placeholder="e.g. Desk Writer"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Clearance Level</label>
                  <select 
                    className="input-field"
                    value={formData.clearance_level}
                    onChange={e => setFormData({...formData, clearance_level: e.target.value})}
                  >
                    <option value="Routine">Routine</option>
                    <option value="Sensitive">Sensitive</option>
                    <option value="Classified">Classified</option>
                    <option value="Top Secret">Top Secret</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Status</label>
                  <select 
                    className="input-field"
                    value={formData.status}
                    onChange={e => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="Active">Active</option>
                    <option value="Detached">Detached</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Date Posted</label>
                  <input 
                    type="date"
                    className="input-field"
                    value={formData.date_posted}
                    onChange={e => setFormData({...formData, date_posted: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-ops-border">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 border border-ops-border rounded-lg hover:bg-ops-border/50 font-bold"
                >
                  CANCEL
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 font-bold"
                >
                  {editingStaff ? 'UPDATE RECORD' : 'SAVE RECORD'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
