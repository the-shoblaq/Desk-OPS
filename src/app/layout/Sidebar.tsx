import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  Move, 
  AlertTriangle, 
  Shield, 
  Users, 
  FileText, 
  LogOut,
  UserCheck,
  UserX,
  Info,
  Contact,
  Clock,
  Settings
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface SidebarItemProps {
  icon: any;
  label: string;
  active: boolean;
  onClick: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ icon: Icon, label, active, onClick }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
      active ? 'bg-ops-accent text-white' : 'text-gray-400 hover:bg-ops-border hover:text-white'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 border-r border-ops-border p-4 flex flex-col h-screen sticky top-0">
      <div className="flex items-center gap-3 px-2 mb-10">
        <Shield className="text-ops-accent" size={28} />
        <h1 className="font-bold text-lg tracking-tight">OPS DESK</h1>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto pr-2 custom-scrollbar">
        <SidebarItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <SidebarItem icon={BookOpen} label="Occurrence Book" active={activeTab === 'ob'} onClick={() => setActiveTab('ob')} />
        <SidebarItem icon={Move} label="Movements" active={activeTab === 'movements'} onClick={() => setActiveTab('movements')} />
        <SidebarItem icon={AlertTriangle} label="Incidents" active={activeTab === 'incidents'} onClick={() => setActiveTab('incidents')} />
        <SidebarItem icon={Shield} label="Armoury" active={activeTab === 'armoury'} onClick={() => setActiveTab('armoury')} />
        <SidebarItem icon={Users} label="Visitors" active={activeTab === 'visitors'} onClick={() => setActiveTab('visitors')} />
        <SidebarItem icon={UserCheck} label="VIP Arrivals" active={activeTab === 'vip'} onClick={() => setActiveTab('vip')} />
        <SidebarItem icon={UserX} label="Suspects" active={activeTab === 'suspects'} onClick={() => setActiveTab('suspects')} />
        <SidebarItem icon={Contact} label="Staff Records" active={activeTab === 'staff'} onClick={() => setActiveTab('staff')} />
        <SidebarItem icon={Clock} label="Shifts" active={activeTab === 'shifts'} onClick={() => setActiveTab('shifts')} />
        <SidebarItem icon={FileText} label="SITREPs" active={activeTab === 'reports'} onClick={() => setActiveTab('reports')} />
        {user?.role === 'Command Admin' && (
          <SidebarItem icon={Settings} label="Admin" active={activeTab === 'admin'} onClick={() => setActiveTab('admin')} />
        )}
        <SidebarItem icon={Info} label="Manual" active={activeTab === 'manual'} onClick={() => setActiveTab('manual')} />
      </nav>

      <div className="pt-4 border-t border-ops-border">
        <div className="px-4 py-3 mb-4 bg-ops-border/30 rounded-lg">
          <p className="text-xs font-bold text-gray-400 uppercase mb-1">Active User</p>
          <p className="text-sm font-medium text-white truncate">{user?.fullName}</p>
          <p className="text-[10px] text-ops-accent uppercase font-bold">{user?.role}</p>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-ops-critical hover:bg-ops-critical/10 rounded-lg transition-all"
        >
          <LogOut size={20} />
          <span className="font-medium">Logout</span>
        </button>
      </div>
    </aside>
  );
};
