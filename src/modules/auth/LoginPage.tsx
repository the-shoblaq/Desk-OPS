import React, { useState } from 'react';
import { Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import { motion } from 'motion/react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const data = await authService.login({ username, password });
      login(data.token, data.user);
    } catch (err) {
      setError('Invalid credentials or connection failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ops-bg p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-panel p-8"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-ops-accent rounded-2xl flex items-center justify-center mb-4 shadow-xl shadow-ops-accent/20">
            <Shield size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Digital OPS Desk</h1>
          <p className="text-gray-400 text-sm">Secure Command & Control System</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="p-3 bg-ops-critical/10 border border-ops-critical/20 text-ops-critical text-sm rounded-lg">{error}</div>}
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Service Number / ID</label>
            <input 
              type="text" 
              className="input-field" 
              value={username}
              onChange={e => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-gray-400 mb-1 uppercase">Password</label>
            <input 
              type="password" 
              className="input-field" 
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="w-full btn-primary justify-center py-3">
            Authorize Access
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-ops-border text-center">
          <p className="text-[10px] text-gray-500 uppercase tracking-widest">
            Authorized Personnel Only • Intranet Access Monitored
          </p>
        </div>
      </motion.div>
    </div>
  );
};
