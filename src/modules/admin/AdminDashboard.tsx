import React, { useState, useEffect } from 'react';
import { Users, FileText, Shield, Activity, Calendar, Download, UserPlus, Trash2, Edit2, CheckCircle, XCircle, Plus } from 'lucide-react';
import { api } from '../../services/api';

export const AdminDashboard: React.FC = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [reportData, setReportData] = useState<any>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [userFormData, setUserFormData] = useState({
    username: '',
    password: '',
    full_name: '',
    role_id: '',
    command_id: localStorage.getItem('ops_command') || ''
  });

  useEffect(() => {
    fetchUsers();
    fetchRoles();
    fetchReportData();
  }, [selectedMonth, selectedYear]);

  const fetchUsers = async () => {
    try {
      const data = await api.get('/api/users');
      setUsers(data);
    } catch (error) {
      console.error('Failed to fetch users:', error);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await api.get('/api/roles');
      setRoles(data);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  const fetchReportData = async () => {
    try {
      const data = await api.get(`/api/reports/monthly?month=${selectedMonth}&year=${selectedYear}`);
      setReportData(data);
    } catch (error) {
      console.error('Failed to fetch report data:', error);
    }
  };

  const handleUserSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await api.put(`/api/users/${editingUser.id}`, userFormData);
      } else {
        await api.post('/api/users', userFormData);
      }
      setIsUserModalOpen(false);
      setEditingUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Failed to save user:', error);
    }
  };

  const deleteUser = async (id: number) => {
    if (window.confirm('Are you sure you want to deactivate this user?')) {
      try {
        await api.delete(`/api/users/${id}`);
        fetchUsers();
      } catch (error) {
        console.error('Failed to delete user:', error);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Command Administration</h2>
          <p className="text-gray-400 text-sm">Manage users, roles, and generate operational reports</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => { setEditingUser(null); setIsUserModalOpen(true); }}
            className="flex items-center gap-2 px-4 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 transition-all font-bold"
          >
            <UserPlus size={20} />
            ADD NEW USER
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Users size={20} className="text-ops-accent" />
              User Management
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-ops-border/50 text-[10px] uppercase tracking-wider text-gray-400">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Command</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ops-border">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-ops-border/20 transition-colors">
                      <td className="px-4 py-4">
                        <div className="font-bold text-sm">{user.full_name}</div>
                        <div className="text-[10px] text-gray-500">@{user.username}</div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="text-xs font-bold text-ops-accent uppercase">{user.role_name}</span>
                      </td>
                      <td className="px-4 py-4 text-xs">{user.command_id}</td>
                      <td className="px-4 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={() => { setEditingUser(user); setUserFormData({ ...user, password: '' }); setIsUserModalOpen(true); }}
                            className="p-2 hover:bg-ops-accent/10 text-ops-accent rounded-lg transition-all"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button 
                            onClick={() => deleteUser(user.id)}
                            className="p-2 hover:bg-ops-critical/10 text-ops-critical rounded-lg transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <FileText size={20} className="text-ops-accent" />
              Monthly Report
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Month</label>
                  <select 
                    className="input-field py-1.5"
                    value={selectedMonth}
                    onChange={e => setSelectedMonth(parseInt(e.target.value))}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i + 1} value={i + 1}>{new Date(0, i).toLocaleString('default', { month: 'long' })}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Year</label>
                  <select 
                    className="input-field py-1.5"
                    value={selectedYear}
                    onChange={e => setSelectedYear(parseInt(e.target.value))}
                  >
                    <option value={2026}>2026</option>
                    <option value={2025}>2025</option>
                  </select>
                </div>
              </div>
              
              {reportData && (
                <div className="space-y-3 pt-4">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Total OB Entries</span>
                    <span className="font-bold">{reportData.totalOB}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Total Incidents</span>
                    <span className="font-bold">{reportData.totalIncidents}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Arms Issued</span>
                    <span className="font-bold">{reportData.armsCount}</span>
                  </div>
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-400">Visitors Logged</span>
                    <span className="font-bold">{reportData.visitorsCount}</span>
                  </div>
                  <button 
                    onClick={() => window.print()}
                    className="w-full mt-4 flex items-center justify-center gap-2 px-4 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 transition-all font-bold"
                  >
                    <Download size={18} />
                    PRINT REPORT
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="glass-panel p-6">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Shield size={20} className="text-ops-pending" />
              Audit Logs
            </h3>
            <p className="text-sm text-gray-400 mb-4">Access read-only audit logs for the entire command.</p>
            <button className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-ops-border rounded-lg hover:bg-ops-border/50 transition-all font-bold">
              <Activity size={18} />
              VIEW AUDIT TRAIL
            </button>
          </div>
        </div>
      </div>

      {isUserModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-panel w-full max-w-md">
            <div className="p-6 border-b border-ops-border flex justify-between items-center">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <UserPlus size={24} className="text-ops-accent" />
                {editingUser ? 'Edit User' : 'New User Account'}
              </h3>
              <button onClick={() => setIsUserModalOpen(false)} className="text-gray-400 hover:text-white">
                <Plus size={24} className="rotate-45" />
              </button>
            </div>
            <form onSubmit={handleUserSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Full Name</label>
                <input 
                  required
                  className="input-field"
                  value={userFormData.full_name}
                  onChange={e => setUserFormData({...userFormData, full_name: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Username</label>
                <input 
                  required
                  className="input-field"
                  value={userFormData.username}
                  onChange={e => setUserFormData({...userFormData, username: e.target.value})}
                />
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Password</label>
                  <input 
                    required
                    type="password"
                    className="input-field"
                    value={userFormData.password}
                    onChange={e => setUserFormData({...userFormData, password: e.target.value})}
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Role</label>
                <select 
                  required
                  className="input-field"
                  value={userFormData.role_id}
                  onChange={e => setUserFormData({...userFormData, role_id: e.target.value})}
                >
                  <option value="">Select Role</option>
                  {roles.map(r => (
                    <option key={r.id} value={r.id}>{r.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex justify-end gap-4 pt-4 border-t border-ops-border">
                <button 
                  type="button"
                  onClick={() => setIsUserModalOpen(false)}
                  className="px-6 py-2 border border-ops-border rounded-lg hover:bg-ops-border/50 font-bold"
                >
                  CANCEL
                </button>
                <button 
                  type="submit"
                  className="px-6 py-2 bg-ops-accent text-white rounded-lg hover:opacity-90 font-bold"
                >
                  {editingUser ? 'UPDATE USER' : 'CREATE USER'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
