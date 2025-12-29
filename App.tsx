import React, { useState } from 'react';
import { 
  Database, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  UserCheck
} from 'lucide-react';
import FBAuthButton from './components/FBAuthButton';
import { FBLead, ConnectionStatus } from './types';
import { syncLeadsToBackend } from './services/apiService';

const App: React.FC = () => {
  const [status, setStatus] = useState<ConnectionStatus>(ConnectionStatus.DISCONNECTED);
  const [leads, setLeads] = useState<FBLead[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoadingLeads, setIsLoadingLeads] = useState(false);
  const [lastSync, setLastSync] = useState<string | null>(null);

  const handleConnect = async (authResponse: any) => {
    setStatus(ConnectionStatus.CONNECTING);
    setIsLoadingLeads(true);

    try {
      // Logic for fetching initial leads after authentication would occur here.
      // Page Access Tokens are typically handled on the backend for security.
      setStatus(ConnectionStatus.CONNECTED);
    } catch (error) {
      console.error("Connection failed", error);
      setStatus(ConnectionStatus.DISCONNECTED);
    } finally {
      setIsLoadingLeads(false);
    }
  };

  const handleSyncToDB = async () => {
    if (leads.length === 0) return;
    
    setIsSyncing(true);
    const result = await syncLeadsToBackend(leads);
    if (result.success) {
      setLastSync(new Date().toLocaleTimeString());
    }
    setIsSyncing(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <header className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center justify-center gap-3">
            <Database className="w-8 h-8 text-blue-600" />
            LeadFlow Manager
          </h1>
          <p className="text-slate-500">Securely sync Facebook Lead Forms to your PostgreSQL database.</p>
        </header>

        <main className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden mb-6">
          <div className="p-8">
            {status !== ConnectionStatus.CONNECTED ? (
              <div className="text-center py-10">
                <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                  <UserCheck className="w-8 h-8" />
                </div>
                <h2 className="text-xl font-bold text-slate-900 mb-2">Connect your account</h2>
                <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                  Authorize LeadFlow to access your Business Pages and retrieve lead data.
                </p>
                <div className="flex justify-center">
                  <FBAuthButton 
                    onSuccess={handleConnect} 
                    isLoading={status === ConnectionStatus.CONNECTING} 
                    label="Connect Facebook Account" 
                  />
                </div>
              </div>
            ) : (
              <div>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-8 border-b border-slate-100">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-50 text-green-600 rounded-full flex items-center justify-center">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Facebook Connected</h2>
                      <p className="text-sm text-slate-500">Monitoring Lead Forms</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button 
                      onClick={handleSyncToDB}
                      disabled={isSyncing || leads.length === 0}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-lg font-medium hover:bg-slate-800 transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                      Sync to Database
                    </button>
                    <button 
                      onClick={() => {
                        setStatus(ConnectionStatus.DISCONNECTED);
                        setLeads([]);
                      }}
                      className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-600 transition-colors"
                    >
                      Disconnect
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400 uppercase tracking-wider px-2">
                    <span>Active Leads ({leads.length})</span>
                    {lastSync && (
                      <span className="text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Last synced: {lastSync}
                      </span>
                    )}
                  </div>
                  
                  {isLoadingLeads ? (
                    <div className="py-20 flex flex-col items-center justify-center text-slate-400 gap-3">
                      <RefreshCw className="w-8 h-8 animate-spin" />
                      <p>Fetching leads...</p>
                    </div>
                  ) : leads.length > 0 ? (
                    <div className="border border-slate-100 rounded-xl divide-y divide-slate-100">
                      {leads.map(lead => (
                        <div key={lead.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-4">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 font-bold uppercase text-xs">
                              {lead.name?.charAt(0) || '?'}
                            </div>
                            <div>
                              <div className="font-semibold text-slate-900">{lead.name}</div>
                              <div className="text-xs text-slate-500">{lead.email}</div>
                            </div>
                          </div>
                          <div className="text-right flex items-center gap-6">
                            <div className="hidden sm:block text-right">
                              <div className="text-xs text-slate-400 font-medium uppercase">Source</div>
                              <div className="text-xs font-semibold text-slate-700">{lead.formName}</div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-slate-300" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center border-2 border-dashed border-slate-100 rounded-xl">
                      <p className="text-slate-400 text-sm italic">No lead data available. Connect a form in Facebook Business Suite.</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </main>

        <footer className="space-y-6">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex gap-3">
            <AlertCircle className="w-5 h-5 text-blue-600 shrink-0" />
            <div className="text-sm text-blue-800 leading-relaxed">
              <strong>Configuration:</strong> To retrieve real-time data, ensure your <code>App ID</code> is correctly set and lead permissions are approved in the Meta App Dashboard.
            </div>
          </div>

          <div className="text-center text-slate-400 text-xs flex items-center justify-center gap-4">
            <a href="#" className="hover:text-slate-600 flex items-center gap-1">API Documentation <ExternalLink className="w-3 h-3" /></a>
            <span>•</span>
            <a href="#" className="hover:text-slate-600">Database Schema</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-600">Webhook Status</a>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default App;