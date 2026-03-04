import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Paperclip, X, Image as ImageIcon, ShieldCheck, Clock, History, AlertCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '../../services/api';

interface OBEntry {
  id: number;
  entry_id: string;
  monthly_sequence: number;
  type: string;
  narration: string;
  status: string;
  created_at: string;
  attachment_data?: string;
  subject: string;
  cross_reference_id?: number;
  writer_service_number: string;
  is_important: number;
  correction_details?: string;
  authorized_by?: number;
}

interface OBFilters {
  q: string;
  type: string;
  status: string;
  startDate: string;
  endDate: string;
}

interface AuditLog {
  id: number;
  user_name: string;
  action: string;
  timestamp: string;
  details: string;
}

export const OBPage: React.FC<{ 
  entries: OBEntry[], 
  onAdd: (data: any) => void,
  onUpdate: (id: number, data: any) => void,
  currentUser?: any
}> = ({ entries, onAdd, onUpdate, currentUser }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<OBEntry | null>(null);
  const [commandStatus, setCommandStatus] = useState<any>(null);
  const [historyEntry, setHistoryEntry] = useState<OBEntry | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [filters, setFilters] = useState<OBFilters>({
    q: '',
    type: '',
    status: '',
    startDate: '',
    endDate: ''
  });

  const [formData, setFormData] = useState({ 
    type: 'Routine', 
    narration: '', 
    status: 'Routine',
    attachment_data: '',
    subject: '',
    cross_reference_id: '',
    writer_service_number: '',
    is_important: false,
    correction_details: ''
  });

  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        writer_service_number: `${currentUser.fullName} (${currentUser.role})`
      }));
    }
  }, [currentUser, showForm]);

  useEffect(() => {
    const fetchContext = async () => {
      try {
        const status = await api.get<any>('/command/status');
        setCommandStatus(status);
      } catch (e) {
        console.error('Failed to fetch OB context');
      }
    };
    fetchContext();
  }, []);

  const fetchHistory = async (entry: OBEntry) => {
    try {
      const logs = await api.get<AuditLog[]>(`/ob/${entry.id}/history`);
      setAuditLogs(logs);
      setHistoryEntry(entry);
    } catch (e) {
      console.error('Failed to fetch history');
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = !filters.q || 
      entry.narration.toLowerCase().includes(filters.q.toLowerCase()) ||
      entry.subject.toLowerCase().includes(filters.q.toLowerCase());
    
    const matchesType = !filters.type || entry.type === filters.type;
    const matchesStatus = !filters.status || entry.status === filters.status;
    
    const entryDate = new Date(entry.created_at);
    const matchesStart = !filters.startDate || entryDate >= new Date(filters.startDate);
    const matchesEnd = !filters.endDate || entryDate <= new Date(filters.endDate + 'T23:59:59');

    return matchesSearch && matchesType && matchesStatus && matchesStart && matchesEnd;
  });

  const formatServiceTime = (dateStr: string) => {
    const date = new Date(dateStr);
    const hours = date.getHours().toString().padStart(2, '0');
    const mins = date.getMinutes().toString().padStart(2, '0');
    return `${hours}${mins} hours`;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, attachment_data: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    if (editingEntry) {
      onUpdate(editingEntry.id, formData);
    } else {
      onAdd(formData);
    }
    closeForm();
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingEntry(null);
    setFormData({ 
      type: 'Routine', 
      narration: '', 
      status: 'Routine', 
      attachment_data: '',
      subject: '',
      cross_reference_id: '',
      writer_service_number: currentUser ? `${currentUser.fullName} (${currentUser.role})` : '',
      is_important: false,
      correction_details: ''
    });
  };

  const startEdit = (entry: OBEntry) => {
    setEditingEntry(entry);
    setFormData({
      type: entry.type,
      narration: entry.narration,
      status: entry.status,
      attachment_data: entry.attachment_data || '',
      subject: entry.subject,
      cross_reference_id: entry.cross_reference_id?.toString() || '',
      writer_service_number: entry.writer_service_number,
      is_important: entry.is_important === 1,
      correction_details: entry.correction_details || ''
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      {/* Command & Control Status Bar */}
      {commandStatus && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }} 
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between bg-ops-border/20 border border-ops-border rounded-xl p-4"
        >
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock size={18} className="text-ops-accent" />
              <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                {commandStatus.isWorkingHours ? 'Working Hours (0800-1600)' : 'After Hours'}
              </span>
            </div>
            <div className="h-8 w-px bg-ops-border" />
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-ops-accent" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold">Current Supervisor</p>
                <p className="text-sm font-bold">{commandStatus.supervisor.full_name} <span className="text-ops-accent text-[10px]">({commandStatus.supervisor.role_name})</span></p>
              </div>
            </div>
            <div className="h-8 w-px bg-ops-border" />
            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-ops-pending" />
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold">Station Officer (SO)</p>
                <p className="text-sm font-bold">{commandStatus.stationOfficer.full_name} <span className="text-ops-pending text-[10px]">({commandStatus.stationOfficer.role_name})</span></p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[10px] text-gray-500 uppercase font-bold">System Time</p>
            <p className="text-sm font-mono">{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })} HRS</p>
          </div>
        </motion.div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Station Diary (e-OB)</h2>
        <button onClick={() => setShowForm(true)} className="btn-primary">
          <Plus size={20} /> New Entry
        </button>
      </div>

      {/* Search & Filters */}
      <div className="glass-panel p-4 grid grid-cols-5 gap-4">
        <div className="col-span-2">
          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Search Keywords</label>
          <input 
            type="text" 
            className="input-field py-1.5" 
            placeholder="Search narration or subject..." 
            value={filters.q}
            onChange={e => setFilters({...filters, q: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Duty Officer</label>
          <input 
            type="text"
            className="input-field py-1.5"
            placeholder="Search Duty Officer..."
            value={filters.type}
            onChange={e => setFilters({...filters, type: e.target.value})}
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Status</label>
          <select 
            className="input-field py-1.5"
            value={filters.status}
            onChange={e => setFilters({...filters, status: e.target.value})}
          >
            <option value="">All Status</option>
            <option>Routine</option>
            <option>Sensitive</option>
            <option>Classified</option>
            <option>Dispatched</option>
          </select>
        </div>
        <div className="flex gap-2">
          <div className="flex-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">From</label>
            <input 
              type="date" 
              className="input-field py-1.5 text-xs" 
              value={filters.startDate}
              onChange={e => setFilters({...filters, startDate: e.target.value})}
            />
          </div>
          <div className="flex-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">To</label>
            <input 
              type="date" 
              className="input-field py-1.5 text-xs" 
              value={filters.endDate}
              onChange={e => setFilters({...filters, endDate: e.target.value})}
            />
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }} 
            animate={{ opacity: 1, height: 'auto' }} 
            exit={{ opacity: 0, height: 0 }}
            className="glass-panel p-6 overflow-hidden"
          >
            <h3 className="text-lg font-bold mb-4">{editingEntry ? 'Correction/Update Entry' : 'New Station Diary Entry'}</h3>
            
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Subject Matter</label>
                <input 
                  type="text"
                  list="subject-suggestions"
                  className="input-field"
                  placeholder="Select or type subject matter..."
                  value={formData.subject}
                  onChange={e => setFormData({...formData, subject: e.target.value})}
                />
                <datalist id="subject-suggestions">
                  <option value="Incident" />
                  <option value="Movement" />
                  <option value="Arrival" />
                  <option value="Issuances of Weapon" />
                  <option value="Mail" />
                  <option value="Collection of Key" />
                  <option value="Visiting Rounds" />
                  <option value="Movement of Vehicles" />
                  <option value="Visitors" />
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Writer Service No.</label>
                <input 
                  type="text"
                  className="input-field bg-ops-border/20 cursor-not-allowed"
                  readOnly
                  value={formData.writer_service_number}
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-4">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Duty Officer Name</label>
                <input 
                  type="text"
                  className="input-field"
                  placeholder="Enter Duty Officer Name..."
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Status</label>
                <select 
                  className="input-field"
                  value={formData.status}
                  onChange={e => setFormData({...formData, status: e.target.value})}
                >
                  <option>Routine</option>
                  <option>Sensitive</option>
                  <option>Classified</option>
                  <option>Dispatched</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Cross Ref (Serial No.)</label>
                <select 
                  className="input-field"
                  value={formData.cross_reference_id}
                  onChange={e => setFormData({...formData, cross_reference_id: e.target.value})}
                >
                  <option value="">No Reference</option>
                  {entries.filter(e => e.id !== editingEntry?.id).map(e => (
                    <option key={e.id} value={e.id}>
                      {e.monthly_sequence} - {e.subject} ({new Date(e.created_at).toLocaleDateString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Information Details</label>
              <textarea 
                className="input-field h-32" 
                placeholder="Enter full information details..."
                value={formData.narration}
                onChange={e => setFormData({...formData, narration: e.target.value})}
              />
            </div>

            {editingEntry && (
              <div className="mb-4">
                <label className="block text-xs font-bold text-ops-pending mb-1 uppercase">Correction Details (Written neatly above)</label>
                <textarea 
                  className="input-field h-20 border-ops-pending/30" 
                  placeholder="Enter correct words for cancellation..."
                  value={formData.correction_details}
                  onChange={e => setFormData({...formData, correction_details: e.target.value})}
                />
              </div>
            )}
            
            <div className="mb-6 flex items-center justify-between">
              <div>
                <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Attachment (Photo max 5MB)</label>
                <div className="flex items-center gap-4">
                  <label className="cursor-pointer flex items-center gap-2 px-4 py-2 bg-ops-border/50 hover:bg-ops-border rounded-lg transition-all text-sm">
                    <Paperclip size={16} />
                    <span>{formData.attachment_data ? 'Change Photo' : 'Upload Photo'}</span>
                    <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                  </label>
                  {formData.attachment_data && (
                    <div className="relative group">
                      <img src={formData.attachment_data} alt="Preview" className="h-12 w-12 object-cover rounded border border-ops-border" />
                      <button 
                        onClick={() => setFormData({...formData, attachment_data: ''})}
                        className="absolute -top-2 -right-2 bg-ops-critical text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={formData.is_important}
                  onChange={e => setFormData({...formData, is_important: e.target.checked})}
                  className="w-4 h-4 rounded border-ops-border bg-ops-bg text-ops-accent"
                />
                <span className="text-xs font-bold text-gray-400 uppercase">Mark Important (Red Ink)</span>
              </label>
            </div>

            <div className="flex justify-end gap-3">
              <button onClick={closeForm} className="px-4 py-2 text-gray-400 hover:text-white">Cancel</button>
              <button onClick={handleSubmit} className="btn-primary">
                {editingEntry ? 'Apply Correction' : 'Submit Entry'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History Modal */}
      <AnimatePresence>
        {historyEntry && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel w-full max-w-2xl max-h-[80vh] overflow-hidden flex flex-col"
            >
              <div className="p-6 border-b border-ops-border flex justify-between items-center">
                <div>
                  <h3 className="text-xl font-bold flex items-center gap-2">
                    <History size={20} className="text-ops-accent" />
                    Edit History
                  </h3>
                  <p className="text-xs text-gray-500 uppercase mt-1">Entry ID: {historyEntry.entry_id}</p>
                </div>
                <button onClick={() => setHistoryEntry(null)} className="p-2 hover:bg-ops-border rounded-lg transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {auditLogs.length === 0 ? (
                  <div className="text-center py-10 text-gray-500">No edit history found for this entry.</div>
                ) : (
                  auditLogs.map((log) => {
                    const details = JSON.parse(log.details);
                    const changes = details.changes || {};
                    return (
                      <div key={log.id} className="relative pl-6 border-l-2 border-ops-border pb-6 last:pb-0">
                        <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-ops-bg border-2 border-ops-accent" />
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="text-sm font-bold text-ops-accent">{log.action}</span>
                            <span className="text-xs text-gray-500 ml-2">by {log.user_name}</span>
                          </div>
                          <span className="text-[10px] text-gray-500 font-mono">{new Date(log.timestamp).toLocaleString()}</span>
                        </div>
                        {Object.keys(changes).length > 0 ? (
                          <div className="bg-ops-bg/50 rounded-lg p-3 space-y-2 border border-ops-border/30">
                            {Object.entries(changes).map(([key, val]: [string, any]) => (
                              <div key={key} className="text-xs">
                                <span className="font-bold text-gray-400 uppercase mr-2">{key.replace('_', ' ')}:</span>
                                <span className="text-ops-critical line-through mr-2 opacity-60">{val.old?.toString() || 'None'}</span>
                                <span className="text-ops-accent">→ {val.new?.toString() || 'None'}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-xs text-gray-500 italic">Initial creation or no field changes detected.</div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <div className="glass-panel overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-ops-bg border-b border-ops-border">
            <tr>
              <th className="px-4 py-4 text-xs font-bold text-gray-400 uppercase w-20 border-r border-ops-border">Serial No.</th>
              <th className="px-4 py-4 text-xs font-bold text-gray-400 uppercase w-32 border-r border-ops-border">Time</th>
              <th className="px-4 py-4 text-xs font-bold text-gray-400 uppercase w-32 border-r border-ops-border">Ref/Cross Ref</th>
              <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Details of Information</th>
              <th className="px-4 py-4 text-xs font-bold text-gray-400 uppercase text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ops-border">
            {filteredEntries.map((entry: OBEntry, index) => {
              const prevEntry = filteredEntries[index + 1];
              const isNewDay = prevEntry && new Date(entry.created_at).toDateString() !== new Date(prevEntry.created_at).toDateString();

              return (
                <React.Fragment key={entry.id}>
                  {isNewDay && (
                    <tr>
                      <td colSpan={5} className="bg-ops-border/10 py-4 text-center border-y border-ops-border">
                        <span className="text-xs font-bold tracking-widest text-gray-400 uppercase">
                          --- {new Date(entry.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })} ---
                        </span>
                      </td>
                    </tr>
                  )}
                  <tr className="hover:bg-ops-border/10 transition-all group align-top">
                    <td className="px-4 py-6 font-mono text-sm text-ops-accent border-r border-ops-border text-center">
                      {entry.monthly_sequence}
                    </td>
                    <td className="px-4 py-6 text-sm font-mono border-r border-ops-border text-center">
                      {formatServiceTime(entry.created_at)}
                    </td>
                    <td className="px-4 py-6 text-sm border-r border-ops-border text-center">
                      {entry.cross_reference_id ? (
                        <div className="flex flex-col items-center gap-1">
                          <span className="text-[10px] text-gray-500 uppercase font-bold">Ref</span>
                          <span className="text-ops-accent font-bold underline cursor-help bg-ops-accent/10 px-2 py-1 rounded" title="Cross Referenced Record">
                            {entries.find(e => e.id === entry.cross_reference_id)?.monthly_sequence || entry.cross_reference_id}
                          </span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-6 py-6">
                      <div className={`space-y-2 ${entry.is_important ? 'text-ops-critical' : 'text-gray-200'}`}>
                        <div className="flex items-center gap-2">
                          <span className={`font-bold uppercase underline underline-offset-4 ${entry.is_important ? 'decoration-ops-critical' : 'decoration-black'}`}>
                            {entry.subject}
                          </span>
                          {entry.status !== 'Routine' && (
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded uppercase tracking-wider ${
                              entry.status === 'Dispatched' ? 'bg-ops-accent text-white' :
                              entry.status === 'Sensitive' ? 'bg-ops-pending text-black' :
                              entry.status === 'Classified' ? 'bg-ops-critical text-white' :
                              'bg-ops-border text-gray-400'
                            }`}>
                              {entry.status}
                            </span>
                          )}
                          {entry.attachment_data && (
                            <div className="relative group/img">
                              <ImageIcon size={16} className="text-ops-accent cursor-pointer" />
                              <div className="absolute bottom-full left-0 mb-2 hidden group-hover/img:block z-50">
                                <img src={entry.attachment_data} alt="Attachment" className="max-w-[300px] rounded-lg shadow-2xl border border-ops-border" />
                              </div>
                            </div>
                          )}
                        </div>
                        
                        <div className={`text-sm leading-relaxed relative ${entry.is_important ? 'underline decoration-ops-critical/30 underline-offset-4' : ''}`}>
                          {entry.correction_details && (
                            <div className="absolute -top-4 left-0 text-[10px] text-ops-pending font-bold bg-ops-bg px-1">
                              {entry.correction_details}
                            </div>
                          )}
                          <span className={entry.correction_details ? 'opacity-50 line-through decoration-ops-pending' : ''}>
                            {entry.correction_details ? `(${entry.narration})` : entry.narration}
                          </span>
                        </div>

                        <div className="pt-4 flex justify-between items-end border-t border-ops-border/30 mt-4">
                          <div className="text-[10px] text-gray-500 italic">
                            Entry ID: {entry.entry_id} | Duty Officer: {entry.type}
                          </div>
                          <div className="text-right">
                            <div className="text-xs font-bold uppercase">{entry.writer_service_number}</div>
                            <div className="text-[10px] text-gray-500">Digital Signature: {entry.writer_service_number.split(' ').pop()}</div>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-6 text-right">
                      <div className="flex flex-col gap-2 items-end">
                        {entry.status !== 'Dispatched' && (
                          <button 
                            onClick={() => onUpdate(entry.id, { ...entry, status: 'Dispatched' })}
                            className="flex items-center gap-2 px-3 py-1.5 bg-ops-accent text-white hover:opacity-90 rounded-lg transition-all text-xs font-bold border border-ops-accent"
                            title="Dispatch Assignment"
                          >
                            <Send size={14} />
                            <span>DISPATCH</span>
                          </button>
                        )}
                        <button 
                          onClick={() => startEdit(entry)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-ops-accent/10 hover:bg-ops-accent text-ops-accent hover:text-white rounded-lg transition-all text-xs font-bold border border-ops-accent/30"
                          title="Make Correction"
                        >
                          <Edit2 size={14} />
                          <span>CORRECT</span>
                        </button>
                        <button 
                          onClick={() => fetchHistory(entry)}
                          className="flex items-center gap-2 px-3 py-1.5 bg-ops-border/30 hover:bg-ops-border text-gray-400 hover:text-white rounded-lg transition-all text-xs font-bold border border-ops-border"
                          title="View History"
                        >
                          <History size={14} />
                          <span>HISTORY</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
