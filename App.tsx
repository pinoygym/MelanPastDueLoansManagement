
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  LayoutDashboard, 
  Search, 
  Filter, 
  ArrowRight, 
  TrendingUp, 
  AlertCircle,
  Clock,
  ChevronRight,
  Plus,
  Bell,
  CheckCircle2,
  FileText,
  Gavel,
  ShieldAlert,
  Info,
  Sparkles,
  RefreshCw,
  Phone,
  Mail,
  Home,
  MessageSquare,
  History,
  DollarSign
} from 'lucide-react';
import { Borrower, WorkflowStatus, ActionLog } from './types';
import { STATUS_LABELS, STATUS_COLORS, STATUS_FLOW } from './constants';
import { getCollectionStrategy } from './geminiService';

// --- HELPERS ---
const getToday = () => new Date().toISOString().split('T')[0];
const addDays = (dateStr: string, days: number) => {
  const date = new Date(dateStr);
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
};

const generateMocks = (): Borrower[] => [
  { id: '1', fullName: 'Johnathan Wick', loanId: 'LN-9901', status: WorkflowStatus.NOT_LOCATED, daysInStatus: 45, totalLoan: 5000, outstandingBalance: 4200, lastPaymentDate: '2023-10-12', nextActionDueAt: '2024-05-20', hasDisclosure: false },
  { id: '2', fullName: 'Sarah Connor', loanId: 'LN-1022', status: WorkflowStatus.LOCATED, daysInStatus: 12, totalLoan: 12000, outstandingBalance: 8500, lastPaymentDate: '2024-01-05', nextActionDueAt: '2024-05-18', hasDisclosure: true },
  { id: '3', fullName: 'Walter White', loanId: 'LN-8832', status: WorkflowStatus.MOVING, daysInStatus: 90, totalLoan: 25000, outstandingBalance: 12000, lastPaymentDate: '2024-05-01', nextActionDueAt: '2024-06-01', hasDisclosure: true },
  { id: '4', fullName: 'Jesse Pinkman', loanId: 'LN-4412', status: WorkflowStatus.NOT_MOVING, daysInStatus: 32, totalLoan: 3000, outstandingBalance: 2800, lastPaymentDate: '2023-12-15', nextActionDueAt: '2024-05-15', hasDisclosure: false },
  { id: '5', fullName: 'Kim Wexler', loanId: 'LN-7761', status: WorkflowStatus.SECOND_DEMAND_SENT, daysInStatus: 18, totalLoan: 45000, outstandingBalance: 45000, lastPaymentDate: null, nextActionDueAt: '2024-05-25', hasDisclosure: false },
];

export default function App() {
  const [borrowers, setBorrowers] = useState<Borrower[]>(generateMocks());
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'list'>('dashboard');
  
  const selectedBorrower = useMemo(() => 
    borrowers.find(b => b.id === selectedId), [borrowers, selectedId]
  );

  const stats = useMemo(() => {
    const total = borrowers.reduce((acc, b) => acc + b.outstandingBalance, 0);
    const moving = borrowers.filter(b => b.status === WorkflowStatus.MOVING).length;
    return {
      totalVolume: total,
      recoveryRate: (moving / borrowers.length) * 100,
      activeCases: borrowers.length,
      criticalCases: borrowers.filter(b => 
        [WorkflowStatus.NOT_MOVING, WorkflowStatus.FIRST_DEMAND_SENT, WorkflowStatus.SECOND_DEMAND_SENT].includes(b.status)
      ).length
    };
  }, [borrowers]);

  const recordAction = (borrowerId: string, actionType: ActionLog['actionType'], notes: string) => {
    const newLog: ActionLog = {
      id: Math.random().toString(36).substr(2, 9),
      borrowerId,
      actionType,
      notes,
      createdAt: new Date().toLocaleString()
    };
    setLogs(prev => [newLog, ...prev]);
  };

  const updateStatus = (id: string, newStatus: WorkflowStatus) => {
    setBorrowers(prev => prev.map(b => {
      if (b.id !== id) return b;
      
      // Calculate next action date if transitioning to legal states
      let nextDue = b.nextActionDueAt;
      if (newStatus === WorkflowStatus.FIRST_DEMAND_SENT || newStatus === WorkflowStatus.SECOND_DEMAND_SENT) {
        nextDue = addDays(getToday(), 15);
      } else if (newStatus === WorkflowStatus.MOVING) {
        nextDue = addDays(getToday(), 30); // Monthly check
      }

      return { 
        ...b, 
        status: newStatus, 
        daysInStatus: 0,
        nextActionDueAt: nextDue,
        hasDisclosure: newStatus === WorkflowStatus.W_DISCLOSURE ? true : b.hasDisclosure
      };
    }));

    recordAction(id, 'STATUS_CHANGE', `Transitioned to ${STATUS_LABELS[newStatus]}`);
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden text-slate-900 font-sans">
      {/* Sidebar */}
      <nav className="w-20 lg:w-64 bg-white border-r border-slate-200 flex flex-col p-4 space-y-8 z-40 shadow-sm">
        <div className="flex items-center space-x-3 px-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200 shrink-0">
            <ShieldAlert size={24} />
          </div>
          <span className="hidden lg:block text-xl font-bold tracking-tight text-indigo-950">ISABEL</span>
        </div>
        
        <div className="flex-1 space-y-2">
          <NavItem icon={<LayoutDashboard size={20} />} label="Portfolio Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
          <NavItem icon={<Users size={20} />} label="Collection List" active={activeTab === 'list'} onClick={() => setActiveTab('list')} />
        </div>

        <div className="hidden lg:block p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <p className="text-[10px] font-bold text-slate-400 uppercase mb-3 tracking-widest">System Engine</p>
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Recovery Rate</span>
              <span className="font-bold text-emerald-600">{stats.recoveryRate.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${stats.recoveryRate}%` }}
                className="bg-emerald-500 h-full" 
              />
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">FSM Strict Mode Active. 15-day legal lock enforced.</p>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-8 z-30">
          <div className="flex items-center space-x-4 flex-1 max-w-xl">
            <div className="relative w-full group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
              <input 
                type="text" 
                placeholder="Search name, loan ID, or status..."
                className="w-full pl-10 pr-4 py-2 bg-slate-100/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button className="p-2 text-slate-400 hover:text-indigo-600 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs shadow-md">
              JD
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto custom-scrollbar p-8">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' ? (
              <DashboardView key="dash" stats={stats} borrowers={borrowers} />
            ) : (
              <ListView 
                key="list"
                borrowers={borrowers.filter(b => b.fullName.toLowerCase().includes(searchTerm.toLowerCase()))} 
                onSelect={setSelectedId} 
                selectedId={selectedId} 
              />
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Right Rail */}
      <AnimatePresence>
        {selectedId && selectedBorrower && (
          <motion.aside 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="w-full lg:w-[500px] bg-white border-l border-slate-200 z-50 flex flex-col overflow-hidden shadow-2xl fixed lg:relative right-0 h-full"
          >
            <DetailPanel 
              borrower={selectedBorrower} 
              logs={logs.filter(l => l.borrowerId === selectedBorrower.id)}
              onClose={() => setSelectedId(null)}
              onStatusChange={updateStatus}
              onRecordAction={recordAction}
            />
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

function NavItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${
        active 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
      }`}
    >
      <span className={active ? 'text-white' : 'text-slate-400'}>{icon}</span>
      <span className="hidden lg:block font-semibold text-sm">{label}</span>
    </button>
  );
}

function DashboardView({ stats, borrowers }: { stats: any, borrowers: Borrower[], key?: React.Key }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-950 tracking-tight">System Summary</h1>
          <p className="text-slate-500 font-medium">ISABEL Recovery Engine • v2.4.0</p>
        </div>
        <button className="bg-indigo-600 text-white px-5 py-2.5 rounded-2xl text-sm font-bold hover:bg-indigo-700 transition-all flex items-center space-x-2 shadow-xl shadow-indigo-100">
          <Plus size={20} />
          <span>New Borrower</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Overdue Balance" value={`$${(stats.totalVolume / 1000).toFixed(1)}K`} sub="Total AUM" icon={<TrendingUp size={22} />} color="bg-indigo-600" />
        <StatCard label="Success Rate" value={`${stats.recoveryRate.toFixed(1)}%`} sub="Active recovery" icon={<CheckCircle2 size={22} />} color="bg-emerald-500" />
        <StatCard label="Managed Files" value={stats.activeCases.toString()} sub="Total accounts" icon={<Users size={22} />} color="bg-blue-500" />
        <StatCard label="Legal Escalation" value={stats.criticalCases.toString()} sub="In demand phase" icon={<ShieldAlert size={22} />} color="bg-rose-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-[2rem] border border-slate-200 p-8 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Immediate Action Queue</h3>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full uppercase tracking-widest">Needs Review</span>
          </div>
          <div className="space-y-4">
            {borrowers.filter(b => [WorkflowStatus.NOT_MOVING, WorkflowStatus.DEMAND_QUEUE].includes(b.status)).map(b => (
              <div key={b.id} className="flex items-center justify-between p-5 bg-slate-50 rounded-3xl hover:bg-white hover:shadow-md border border-transparent hover:border-slate-100 transition-all cursor-pointer">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${STATUS_COLORS[b.status]} shadow-inner`}>
                    <AlertCircle size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{b.fullName}</h4>
                    <p className="text-xs text-slate-500 font-medium">Overdue since {b.daysInStatus} days • ${b.outstandingBalance.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-6">
                  <div className="text-right hidden sm:block">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">Workflow Stage</p>
                    <p className="text-xs font-bold text-slate-700">{STATUS_LABELS[b.status]}</p>
                  </div>
                  <ChevronRight size={20} className="text-slate-300" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white relative overflow-hidden flex flex-col h-full shadow-2xl">
            <div className="relative z-10 flex-1">
              <h3 className="text-xl font-bold mb-2">Legal Compliance</h3>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">The system automatically enforces 15-day pauses between demand letters to ensure legal standing for Small Claims Court.</p>
              
              <div className="space-y-5">
                <ComplianceRow label="Disclosure Requirement" active={true} />
                <ComplianceRow label="Service of Notice" active={true} />
                <ComplianceRow label="Wait Period (15d)" active={true} />
              </div>
            </div>
            
            <div className="mt-8 pt-8 border-t border-white/10 relative z-10">
              <div className="flex justify-between items-center mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Escalation Limit</span>
                <span className="text-xs font-bold text-emerald-400 uppercase">92% Compliance</span>
              </div>
              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full w-[92%]" />
              </div>
            </div>

            <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ComplianceRow({ label, active }: { label: string, active: boolean }) {
  return (
    <div className="flex items-center space-x-3 text-sm">
      <div className={`w-5 h-5 rounded-full flex items-center justify-center ${active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-700 text-slate-500'}`}>
        <CheckCircle2 size={14} />
      </div>
      <span className={active ? 'text-slate-200' : 'text-slate-500'}>{label}</span>
    </div>
  );
}

function StatCard({ label, value, sub, icon, color }: { label: string, value: string, sub: string, icon: React.ReactNode, color: string }) {
  return (
    <div className="bg-white p-7 rounded-[2rem] border border-slate-200 shadow-sm hover:shadow-lg hover:border-indigo-100 transition-all group overflow-hidden relative">
      <div className="relative z-10">
        <div className={`w-12 h-12 rounded-2xl ${color} flex items-center justify-center text-white mb-6 shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform`}>
          {icon}
        </div>
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <h3 className="text-3xl font-black text-slate-900 mt-2">{value}</h3>
        <p className="text-xs text-slate-500 font-medium mt-1">{sub}</p>
      </div>
      <div className="absolute right-0 bottom-0 opacity-5 group-hover:opacity-10 transition-opacity">
        <ShieldAlert size={120} className="-mr-10 -mb-10" />
      </div>
    </div>
  );
}

function ListView({ borrowers, onSelect, selectedId }: { borrowers: Borrower[], onSelect: (id: string) => void, selectedId: string | null | undefined, key?: React.Key }) {
  return (
    <div className="bg-white rounded-[2rem] border border-slate-200 overflow-hidden shadow-sm">
      <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
        <h3 className="text-xl font-bold text-slate-900">Collection Portfolio</h3>
        <div className="flex space-x-2">
          <button className="flex items-center space-x-2 px-4 py-2 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <Filter size={16} />
            <span>Filter</span>
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-slate-50/80 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">
            <tr>
              <th className="px-8 py-5">Borrower Identity</th>
              <th className="px-8 py-5">Workflow State</th>
              <th className="px-8 py-5">Exposure</th>
              <th className="px-8 py-5">Last Activity</th>
              <th className="px-8 py-5 text-right">Escalation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {borrowers.map(b => (
              <tr 
                key={b.id} 
                className={`group hover:bg-indigo-50/30 cursor-pointer transition-all ${selectedId === b.id ? 'bg-indigo-50 border-l-4 border-l-indigo-600' : ''}`}
                onClick={() => onSelect(b.id)}
              >
                <td className="px-8 py-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black text-xs group-hover:bg-white transition-colors">
                      {b.fullName.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900">{b.fullName}</p>
                      <p className="text-[10px] font-black text-slate-400 tracking-wider">ID: {b.loanId}</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_COLORS[b.status]}`}>
                    {STATUS_LABELS[b.status]}
                  </span>
                </td>
                <td className="px-8 py-6">
                  <p className="text-sm font-bold text-slate-900">${b.outstandingBalance.toLocaleString()}</p>
                  <div className="w-24 bg-slate-100 h-1 rounded-full mt-2 overflow-hidden">
                    <div className="bg-indigo-400 h-full" style={{ width: `${(b.outstandingBalance / b.totalLoan) * 100}%` }} />
                  </div>
                </td>
                <td className="px-8 py-6">
                  <p className="text-sm font-medium text-slate-600">{b.lastPaymentDate || 'Never'}</p>
                </td>
                <td className="px-8 py-6 text-right">
                  <button className="text-indigo-600 font-bold text-xs hover:underline decoration-2 underline-offset-4">Open Case</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DetailPanel({ 
  borrower, 
  logs, 
  onClose, 
  onStatusChange,
  onRecordAction
}: { 
  borrower: Borrower, 
  logs: ActionLog[], 
  onClose: () => void,
  onStatusChange: (id: string, s: WorkflowStatus) => void,
  onRecordAction: (id: string, type: ActionLog['actionType'], notes: string) => void
}) {
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'info' | 'audit' | 'actions'>('info');

  const fetchAiStrategy = async () => {
    setIsAiLoading(true);
    const result = await getCollectionStrategy(borrower, logs);
    setAiAnalysis(result);
    setIsAiLoading(false);
  };

  const isLocked = (borrower.status === WorkflowStatus.FIRST_DEMAND_SENT || borrower.status === WorkflowStatus.SECOND_DEMAND_SENT) && borrower.daysInStatus < 15;

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="p-8 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-md z-10">
        <div className="flex items-center space-x-4">
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 transition-colors">
            <ArrowRight size={20} />
          </button>
          <div>
            <h2 className="text-lg font-black text-slate-950 tracking-tight">Case Overview</h2>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{borrower.loanId}</p>
          </div>
        </div>
        <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${STATUS_COLORS[borrower.status]}`}>
          {STATUS_LABELS[borrower.status]}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 px-8 bg-slate-50/50">
        <TabBtn active={activeTab === 'info'} onClick={() => setActiveTab('info')} label="Profile" icon={<Users size={14} />} />
        <TabBtn active={activeTab === 'actions'} onClick={() => setActiveTab('actions')} label="Interactions" icon={<MessageSquare size={14} />} />
        <TabBtn active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} label="Audit Log" icon={<History size={14} />} />
      </div>

      <div className="flex-1 overflow-auto custom-scrollbar p-8 space-y-10 pb-40">
        {activeTab === 'info' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
            {/* Identity */}
            <section className="flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-[2rem] bg-indigo-600 flex items-center justify-center text-white text-4xl font-black shadow-2xl shadow-indigo-100 mb-6">
                {borrower.fullName.split(' ').map(n => n[0]).join('')}
              </div>
              <h3 className="text-2xl font-black text-slate-950">{borrower.fullName}</h3>
              <div className="flex items-center space-x-3 mt-2">
                <span className="flex items-center space-x-1 text-xs font-bold text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
                  <Home size={12} />
                  <span>Located</span>
                </span>
                <span className={`flex items-center space-x-1 text-xs font-bold px-3 py-1 rounded-full ${borrower.hasDisclosure ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'}`}>
                  {borrower.hasDisclosure ? <CheckCircle2 size={12} /> : <AlertCircle size={12} />}
                  <span>{borrower.hasDisclosure ? 'Disclosure OK' : 'No Disclosure'}</span>
                </span>
              </div>
            </section>

            {/* FSM Status Progress */}
            <section className="bg-indigo-900 rounded-[2rem] p-6 text-white overflow-hidden relative">
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-6">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-200">Current Phase Progression</h4>
                  <Gavel size={18} className="text-indigo-400" />
                </div>
                
                <div className="space-y-4">
                   <div className="grid grid-cols-1 gap-2">
                      {STATUS_FLOW[borrower.status]?.map(next => (
                        <button 
                          key={next}
                          onClick={() => onStatusChange(borrower.id, next)}
                          disabled={isLocked}
                          className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all ${
                            isLocked 
                            ? 'bg-slate-800/50 border-slate-700 text-slate-500 cursor-not-allowed'
                            : 'bg-white/10 border-white/20 hover:bg-white/20 text-white'
                          }`}
                        >
                          <div className="text-left">
                            <p className="text-xs font-bold">{STATUS_LABELS[next]}</p>
                            <p className="text-[10px] text-white/50">{isLocked ? `Legal lock: ${15 - borrower.daysInStatus} days remaining` : 'Advance workflow node'}</p>
                          </div>
                          {!isLocked && <ChevronRight size={16} />}
                          {isLocked && <Clock size={16} />}
                        </button>
                      ))}
                   </div>
                </div>
              </div>
              <div className="absolute -right-4 -top-4 w-32 h-32 bg-white/5 rounded-full blur-2xl" />
            </section>

            {/* AI Assistant */}
            <section className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center space-x-2">
                  <Sparkles size={16} className="text-indigo-500" />
                  <span>AI Recovery Intelligence</span>
                </h4>
                <button 
                  onClick={fetchAiStrategy}
                  disabled={isAiLoading}
                  className="p-2 hover:bg-indigo-50 rounded-xl transition-colors text-indigo-600 disabled:opacity-30"
                >
                  <RefreshCw size={18} className={isAiLoading ? 'animate-spin' : ''} />
                </button>
              </div>

              {!aiAnalysis ? (
                <div className="p-8 border-2 border-dashed border-slate-100 rounded-[2rem] text-center">
                  <p className="text-xs font-bold text-slate-400 mb-4">Run real-time behavior analysis</p>
                  <button onClick={fetchAiStrategy} className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">Launch Predictor</button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="space-y-4">
                  <div className={`p-6 rounded-[2rem] border ${aiAnalysis.riskLevel === 'Critical' ? 'bg-rose-50 border-rose-100' : 'bg-indigo-50 border-indigo-100'}`}>
                    <p className="text-[10px] font-black uppercase text-indigo-600 mb-2 tracking-widest">Risk Analysis</p>
                    <p className="text-sm font-medium text-slate-700 leading-relaxed italic">"{aiAnalysis.riskAnalysis}"</p>
                  </div>
                  <div className="p-6 bg-slate-900 rounded-[2rem] text-white">
                    <p className="text-[10px] font-black uppercase text-emerald-400 mb-3 tracking-widest">Suggested Tactic</p>
                    <p className="text-sm font-bold mb-4">{aiAnalysis.suggestedTactic}</p>
                    <div className="p-4 bg-white/5 rounded-2xl text-[11px] font-mono text-slate-400 leading-relaxed">
                      {aiAnalysis.messageTemplate}
                    </div>
                  </div>
                </motion.div>
              )}
            </section>
          </motion.div>
        )}

        {activeTab === 'actions' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Execution Module</h4>
            <div className="grid grid-cols-2 gap-4">
              <ActionButton 
                icon={<Phone />} 
                label="Call Log" 
                description="Log a telephonic conversation with the borrower"
                onClick={() => onRecordAction(borrower.id, 'CALL', 'Spoke to borrower regarding balance.')} 
              />
              <ActionButton 
                icon={<Mail />} 
                label="Send Letter" 
                description="Generate and track a physical or digital demand letter"
                onClick={() => onRecordAction(borrower.id, 'LETTER', 'Generated demand notice.')} 
              />
              <ActionButton 
                icon={<MessageSquare />} 
                label="Record SMS" 
                description="Log a text message reminder sent to the primary contact"
                onClick={() => onRecordAction(borrower.id, 'SMS', 'Sent automated text reminder.')} 
              />
              <ActionButton 
                icon={<DollarSign />} 
                label="Log Payment" 
                description="Register a full or partial credit to the outstanding balance"
                onClick={() => onRecordAction(borrower.id, 'PAYMENT', 'Partial payment confirmed.')} 
              />
            </div>
            
            <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100">
               <textarea 
                 placeholder="Enter custom interaction notes..."
                 className="w-full bg-transparent border-none focus:ring-0 text-sm font-medium resize-none h-32"
               />
               <div className="flex justify-end mt-4">
                 <button className="bg-slate-900 text-white px-6 py-2 rounded-xl text-xs font-bold hover:bg-black transition-colors">Save Interaction</button>
               </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'audit' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest">Case Timeline</h4>
            <div className="space-y-4 relative before:absolute before:left-5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
              {logs.map((log, idx) => (
                <div key={log.id} className="relative pl-12">
                  <div className={`absolute left-2 top-2 w-6 h-6 rounded-full flex items-center justify-center text-white text-[8px] z-10 ${
                    log.actionType === 'STATUS_CHANGE' ? 'bg-indigo-600' : 'bg-slate-400'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="p-5 bg-white border border-slate-100 rounded-3xl shadow-sm">
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest">{log.actionType}</span>
                      <span className="text-[10px] font-bold text-slate-300">{log.createdAt}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-700 leading-relaxed">{log.notes}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Floating Action Bar */}
      <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-white via-white to-transparent pointer-events-none">
        <div className="bg-slate-900 text-white p-4 rounded-3xl flex items-center justify-between shadow-2xl pointer-events-auto">
          <div className="flex items-center space-x-4 pl-2">
             <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
               <DollarSign size={20} />
             </div>
             <div>
               <p className="text-[10px] font-black text-indigo-400 uppercase">Exposure</p>
               <p className="text-sm font-bold">${borrower.outstandingBalance.toLocaleString()}</p>
             </div>
          </div>
          <button className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all">
            Initiate Recovery
          </button>
        </div>
      </div>
    </div>
  );
}

function TabBtn({ active, onClick, label, icon }: { active: boolean, onClick: () => void, label: string, icon: React.ReactNode }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex items-center justify-center space-x-2 py-4 border-b-2 transition-all ${
        active ? 'border-indigo-600 text-indigo-600 font-black' : 'border-transparent text-slate-400 font-bold hover:text-slate-600'
      }`}
    >
      {icon}
      <span className="text-xs uppercase tracking-widest">{label}</span>
    </button>
  );
}

function ActionButton({ icon, label, description, onClick }: { icon: React.ReactNode, label: string, description: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className="flex flex-col items-center justify-center p-6 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-600 transition-all group relative"
    >
      <div className="mb-3 text-slate-400 group-hover:text-indigo-600 transition-colors">{icon}</div>
      <span className="text-[10px] font-black uppercase tracking-widest">{label}</span>
      
      {/* Tooltip */}
      <div className="absolute -top-14 left-1/2 -translate-x-1/2 px-3 py-2 bg-slate-900 text-white text-[10px] font-bold rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-200 pointer-events-none whitespace-normal w-40 shadow-2xl z-50 transform translate-y-1 group-hover:translate-y-0">
        {description}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
      </div>
    </button>
  );
}
