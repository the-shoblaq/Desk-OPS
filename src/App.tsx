import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import { MainLayout } from './app/layout/MainLayout';
import { LoginPage } from './modules/auth/LoginPage';
import { DashboardPage } from './modules/dashboard/DashboardPage';
import { OBPage } from './modules/occurrence-book/OBPage';
import { MovementPage } from './modules/movement/MovementPage';
import { IncidentPage } from './modules/incidents/IncidentPage';
import { ArmsDashboard } from './modules/arms-ammunition/ArmsDashboard';
import { VisitorPage } from './modules/visitors/VisitorPage';
import { SITREPPage } from './modules/sitrep/SITREPPage';
import { VIPPage } from './modules/vip/VIPPage';
import { SuspectPage } from './modules/suspects/SuspectPage';
import { ManualPage } from './modules/manual/ManualPage';
import { StaffPage } from './modules/staff/StaffPage';
import { ShiftManagement } from './modules/shifts/ShiftManagement';
import { AdminDashboard } from './modules/admin/AdminDashboard';
import { obService, dashboardService } from './services/authService';

export default function App() {
  const { user, token, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState<any>({});
  const [obEntries, setObEntries] = useState<any[]>([]);

  useEffect(() => {
    let socket: WebSocket | null = null;
    
    if (isAuthenticated) {
      fetchStats();
      fetchOB();
      
      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        socket = new WebSocket(`${protocol}//${window.location.host}`);
        
        socket.onmessage = (event) => {
          try {
            const msg = JSON.parse(event.data);
            if (msg.type === 'NEW_OB_ENTRY') {
              setObEntries(prev => [msg.data, ...prev]);
              fetchStats();
            }
            if (msg.type === 'UPDATE_OB_ENTRY') {
              setObEntries(prev => prev.map(e => e.id === msg.data.id ? msg.data : e));
            }
          } catch (e) {
            console.error('WebSocket message parse error:', e);
          }
        };

        socket.onerror = (error) => {
          console.error('WebSocket error:', error);
        };

        socket.onclose = () => {
          console.log('WebSocket connection closed');
        };
      } catch (err) {
        console.error('WebSocket connection failed:', err);
      }
    }

    return () => {
      if (socket) {
        socket.close();
      }
    };
  }, [isAuthenticated]);

  const fetchStats = async () => {
    try {
      const data = await dashboardService.getStats();
      if (data) setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    }
  };

  const fetchOB = async () => {
    try {
      const data = await obService.getAll();
      if (data) setObEntries(data);
    } catch (err) {
      console.error('Failed to fetch OB:', err);
    }
  };

  const handleAddOB = async (formData: any) => {
    try {
      await obService.create(formData);
    } catch (err) {
      console.error('Failed to create OB entry');
    }
  };

  const handleUpdateOB = async (id: number, formData: any) => {
    try {
      await obService.update(id, formData);
    } catch (err) {
      console.error('Failed to update OB entry');
    }
  };

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <MainLayout activeTab={activeTab} setActiveTab={setActiveTab}>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === 'dashboard' && <DashboardPage stats={stats} />}
          {activeTab === 'ob' && <OBPage entries={obEntries} onAdd={handleAddOB} onUpdate={handleUpdateOB} currentUser={user} />}
          {activeTab === 'movements' && <MovementPage />}
          {activeTab === 'incidents' && <IncidentPage />}
          {activeTab === 'armoury' && <ArmsDashboard />}
          {activeTab === 'visitors' && <VisitorPage />}
          {activeTab === 'vip' && <VIPPage />}
          {activeTab === 'suspects' && <SuspectPage />}
          {activeTab === 'staff' && <StaffPage />}
          {activeTab === 'shifts' && <ShiftManagement />}
          {activeTab === 'admin' && <AdminDashboard />}
          {activeTab === 'reports' && <SITREPPage />}
          {activeTab === 'manual' && <ManualPage />}
          
          {!['dashboard', 'ob', 'movements', 'incidents', 'armoury', 'visitors', 'vip', 'suspects', 'staff', 'shifts', 'admin', 'reports', 'manual'].includes(activeTab) && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <Shield size={64} className="mb-4 opacity-20" />
              <h3 className="text-xl font-bold">Module Under Development</h3>
              <p>This section is currently being digitized for the {activeTab} operations.</p>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </MainLayout>
  );
}
