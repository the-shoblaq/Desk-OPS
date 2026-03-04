import React, { useState, useEffect } from 'react';
import { Clock, User, ArrowRight, CheckCircle, AlertCircle, Send, Shield, Plus } from 'lucide-react';
import { api } from '../../services/api';

export const ShiftManagement: React.FC = () => {
  const [shifts, setShifts] = useState<any[]>([]);
  const [activeShift, setActiveShift] = useState<any>(null);
  const [isHandoverModalOpen, setIsHandoverModalOpen] = useState(false);
  const [handoverData, setHandoverData] = useState({
    incoming_officer_id: '',
    shift_summary: '',
    pending_issues: '',
    arms_status: '',
    incident_status: ''
  });
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    fetchShifts();
    fetchUsers();
  }, []);

  const fetchShifts = async () => {
    try {
      const data = await api.get<any[]>('/api/shifts');
      setShifts(data);
      const active = data.find((s: any) => s.status === 'Active');
      setActiveShift(active);
    } catch (error) {
      console.error('Failed to fetch shifts:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const data = await api.get('/api/users');
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const startShift = async (type: 'Day' | 'Night') => {
    try {
      await api.post('/api/shifts/start', { type });
      fetchShifts();
    } catch (error) {
      console.error('Failed to start shift:', error);
    }
  };

  const endShift = async () => {
    if (!activeShift) return;
    try {
      await api.post(`/api/shifts/end/${activeShift.id}`, {});
      setIsHandoverModalOpen(true);
      fetchShifts();
    } catch (error) {
      console.error('Failed to end shift:', error);
    }
  };

  const submitHandover = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/api/handovers', handoverData);
      setIsHandoverModalOpen(false);
      setHandoverData({
        incoming_officer_id: '',
        shift_summary: '',
        pending_issues: '',
        arms_status: '',
        incident_status: ''
      });
    } catch (error) {
      console.error('Failed to submit handover:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Shift Management</h2>
          <p className="text-gray-400 text-sm">Monitor and manage operational shifts and handovers</p>
        </div>
        <div className="flex gap-4">
          {!activeShift ? (
            <>
              <button 
                onClick={() => startShift('Day')}
                className="flex items-center gap-2 px-4 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 transition-all font-bold"
              >
                <Clock size={20} />
                START DAY SHIFT
              </button>
              <button 
                onClick={() => startShift('Night')}
                className="flex items-center gap-2 px-4 py-2 bg-ops-pending text-white rounded-lg hover:opacity-90 transition-all font-bold"
              >
                <Clock size={20} />
                START NIGHT SHIFT
              </button>
            </>
          ) : (
            <button 
              onClick={endShift}
              className="flex items-center gap-2 px-4 py-2 bg-ops-critical text-white rounded-lg hover:opacity-90 transition-all font-bold"
            >
              <CheckCircle size={20} />
              END CURRENT SHIFT
            </button>
          )}
        </div>
      </div>

      {activeShift && (
        <div className="glass-panel p-6 border-l-4 border-ops-accent">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-ops-accent/20 text-ops-accent rounded-xl">
                <Clock size={24} />
              </div>
              <div>
                <h3 className="text-lg font-bold">Active {activeShift.type} Shift</h3>
                <p className="text-sm text-gray-400">Started at {new Date(activeShift.start_time).toLocaleString()}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-ops-accent font-bold">
              <User size={20} />
              {activeShift.user_name}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Clock size={20} className="text-ops-accent" />
            Shift History
          </h3>
          <div className="space-y-4">
            {shifts.map((shift) => (
              <div key={shift.id} className="flex items-center justify-between p-4 border border-ops-border rounded-xl hover:bg-ops-border/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`p-2 rounded-lg ${shift.type === 'Day' ? 'bg-ops-accent/10 text-ops-accent' : 'bg-ops-pending/10 text-ops-pending'}`}>
                    <Clock size={18} />
                  </div>
                  <div>
                    <div className="font-bold">{shift.type} Shift</div>
                    <div className="text-[10px] text-gray-500 uppercase">{new Date(shift.start_time).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="text-sm text-gray-400">
                  {new Date(shift.start_time).toLocaleTimeString()} - {shift.end_time ? new Date(shift.end_time).toLocaleTimeString() : 'ACTIVE'}
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <User size={14} />
                  {shift.user_name}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${shift.status === 'Active' ? 'bg-ops-accent/20 text-ops-accent' : 'bg-gray-500/20 text-gray-400'}`}>
                  {shift.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <AlertCircle size={20} className="text-ops-pending" />
            Shift Protocol
          </h3>
          <div className="space-y-4 text-sm text-gray-400">
            <p>• Shifts must be handed over digitally at the end of each duty period.</p>
            <p>• The system automatically locks editing for past shifts once the Duty Officer approves the handover.</p>
            <p>• Pending issues and arms inventory must be reconciled during the handover process.</p>
          </div>
        </div>
      </div>

      {isHandoverModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-2xl">
            <div className="p-6 border-b border-ops-border flex justify-between items-center">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Send size={24} className="text-ops-accent" />
                Digital Handover Form
              </h3>
              <button onClick={() => setIsHandoverModalOpen(false)} className="text-gray-400 hover:text-white">
                <Plus size={24} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={submitHandover} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Incoming Officer</label>
                  <select 
                    required
                    className="input-field"
                    value={handoverData.incoming_officer_id}
                    onChange={e => setHandoverData({...handoverData, incoming_officer_id: e.target.value})}
                  >
                    <option value="">Select Incoming Officer</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name} ({u.role_name})</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Shift Summary</label>
                  <textarea 
                    required
                    rows={3}
                    className="input-field resize-none"
                    value={handoverData.shift_summary}
                    onChange={e => setHandoverData({...handoverData, shift_summary: e.target.value})}
                    placeholder="Provide a concise summary of the shift events..."
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Arms Status</label>
                  <input 
                    className="input-field"
                    value={handoverData.arms_status}
                    onChange={e => setHandoverData({...handoverData, arms_status: e.target.value})}
                    placeholder="e.g. All arms accounted for"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Incident Status</label>
                  <input 
                    className="input-field"
                    value={handoverData.incident_status}
                    onChange={e => setHandoverData({...handoverData, incident_status: e.target.value})}
                    placeholder="e.g. 2 active incidents"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Pending Issues</label>
                  <textarea 
                    rows={2}
                    className="input-field resize-none"
                    value={handoverData.pending_issues}
                    onChange={e => setHandoverData({...handoverData, pending_issues: e.target.value})}
                    placeholder="List any issues to be carried forward to the next shift..."
                  />
                </div>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-ops-border">
                <button 
                  type="button"
                  onClick={() => setIsHandoverModalOpen(false)}
                  className="px-6 py-2 border border-ops-border rounded-lg hover:bg-ops-border/50 font-bold"
                >
                  CANCEL
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 font-bold"
                >
                  SUBMIT HANDOVER
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
