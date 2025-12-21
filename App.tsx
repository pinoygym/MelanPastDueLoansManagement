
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
  DollarSign,
  Activity,
  ArrowUpRight,
  Scale,
  Download,
  Loader2,
  Send,
  Copy
} from 'lucide-react';
import { pdf } from '@react-pdf/renderer';
// @ts-ignore
import FileSaver from 'file-saver';
import { Borrower, WorkflowStatus, ActionLog } from './types';
import { STATUS_LABELS, STATUS_COLORS, STATUS_FLOW, STATUS_GROUPS } from './constants';
import { getCollectionStrategy } from './geminiService';
import { DemandLetterPDF } from './DocumentEngine';

const generateMocks = (): Borrower[] => [
  { id: '1', fullName: 'Johnathan Wick', loanId: 'LN-9901', status: WorkflowStatus.NOT_LOCATED, daysInStatus: 45, totalLoan: 5000, outstandingBalance: 4200, lastPaymentDate: '2023-10-12', nextActionDueAt: '2024-05-20', hasDisclosure: false },
  { id: '2', fullName: 'Sarah Connor', loanId: 'LN-1022', status: WorkflowStatus.LOCATED, daysInStatus: 12, totalLoan: 12000, outstandingBalance: 8500, lastPaymentDate: '2024-01-05', nextActionDueAt: '2024-05-18', hasDisclosure: true },
  { id: '3', fullName: 'Walter White', loanId: 'LN-8832', status: WorkflowStatus.MOVING, daysInStatus: 90, totalLoan: 25000, outstandingBalance: 12000, lastPaymentDate: '2024-05-01', nextActionDueAt: '2024-06-01', hasDisclosure: true },
  { id: '4', fullName: 'Jesse Pinkman', loanId: 'LN-4412', status: WorkflowStatus.NOT_MOVING, daysInStatus: 32, totalLoan: 3000, outstandingBalance: 2800, lastPaymentDate: '2023-12-15', nextActionDueAt: '2024-05-15', hasDisclosure: false },
  { id: '5', fullName: 'Kim Wexler', loanId: 'LN-7761', status: WorkflowStatus.SECOND_DEMAND, daysInStatus: 18, totalLoan: 45000, outstandingBalance: 45000, lastPaymentDate: null, nextActionDueAt: '2024-05-25', hasDisclosure: false },
  { id: '6', fullName: 'Saul Goodman', loanId: 'LN-1122', status: WorkflowStatus.DEMAND_QUEUE, daysInStatus: 5, totalLoan: 8000, outstandingBalance: 7500, lastPaymentDate: '2024-02-10', nextActionDueAt: '2024-05-22', hasDisclosure: true },
];

export default function App() {
  const [borrowers, setBorrowers] = useState<Borrower[]>(generateMocks());
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'CRITICAL' | 'LEGAL' | 'RECOVERY'>('ALL');
  const [showTable, setShowTable] = useState(false);

  const filteredBorrowers = useMemo(() => {
    if (activeFilter === 'ALL') return borrowers;
    return borrowers.filter(b => STATUS_GROUPS[activeFilter].includes(b.status));
  }, [borrowers, activeFilter]);

  const stats = useMemo(() => {
    const total = borrowers.reduce((acc, b) => acc + b.outstandingBalance, 0);
    return {
      totalVolume: total,
      critical: borrowers.filter(b => STATUS_GROUPS.CRITICAL.includes(b.status)).length,
      legal: borrowers.filter(b => STATUS_GROUPS.LEGAL.includes(b.status)).length,
      recovery: borrowers.filter(b => STATUS_GROUPS.RECOVERY.includes(b.status)).length,
      recoveryRate: borrowers.length > 0 ? (borrowers.filter(b => b.status === WorkflowStatus.MOVING).length / borrowers.length) * 100 : 0
    };
  }, [borrowers]);

  const handleCardClick = (filter: 'CRITICAL' | 'LEGAL' | 'RECOVERY') => {
    if (activeFilter === filter && showTable) {
      setShowTable(false);
      setActiveFilter('ALL');
    } else {
      setActiveFilter(filter);
      setShowTable(true);
    }
  };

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
    setBorrowers(prev => prev.map(b => (b.id === id ? { ...b, status: newStatus, daysInStatus: 0 } : b)));
    recordAction(id, 'STATUS_CHANGE', `Status updated to ${STATUS_LABELS[newStatus]}`);
  };

  return (
    <div className="flex h-screen bg-[#F1F5F9] text-[#0F172A] font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden">
      
      {/* Sidebar - Refined spacing */}
      <nav className="w-20 lg:w-72 bg-white border-r border-slate-200 flex flex-col p-6 z-40 transition-all duration-300 shadow-sm overflow-y-auto custom-scrollbar">
        <div className="flex items-center space-x-3 mb-10 px-2">
          <div className="w-11 h-11 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-100">
            <Scale size={24} />
          </div>
          <span className="hidden lg:block text-xl font-black tracking-tighter text-slate-900">MILAN</span>
        </div>
        
        <div className="flex-1 space-y-1.5">
          <SidebarItem icon={<Activity size={20} />} label="Operational Overview" active={activeFilter === 'ALL' && !showTable} onClick={() => { setActiveFilter('ALL'); setShowTable(false); }} />
          <div className="py-4 px-3">
             <span className="hidden lg:block text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Recovery Queues</span>
          </div>
          <SidebarItem icon={<AlertCircle size={20} />} label="Critical Path" active={activeFilter === 'CRITICAL'} onClick={() => handleCardClick('CRITICAL')} />
          <SidebarItem icon={<ShieldAlert size={20} />} label="Legal Pipeline" active={activeFilter === 'LEGAL'} onClick={() => handleCardClick('LEGAL')} />
          <SidebarItem icon={<TrendingUp size={20} />} label="Recovery Hub" active={activeFilter === 'RECOVERY'} onClick={() => handleCardClick('RECOVERY')} />
        </div>

        <div className="mt-auto pt-6 border-t border-slate-100 hidden lg:block">
          <div className="bg-slate-50 p-5 rounded-3xl">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Recovery</span>
              <span className="text-xs font-black text-indigo-600">{stats.recoveryRate.toFixed(1)}%</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <motion.div initial={{ width: 0 }} animate={{ width: `${stats.recoveryRate}%` }} className="bg-indigo-600 h-full" />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative bg-white">
        <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-10 z-30 shrink-0">
          <div className="flex items-center space-x-6 flex-1">
            <div className="relative max-w-lg w-full">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input 
                type="text" 
                placeholder="Search case registry by ID or Name..."
                className="w-full pl-11 pr-4 py-3 bg-slate-100/70 border-2 border-transparent focus:border-indigo-500/10 focus:bg-white rounded-2xl text-sm transition-all outline-none"
              />
            </div>
          </div>
          <div className="flex items-center space-x-5">
            <button className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all relative">
              <Bell size={20} />
              <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white" />
            </button>
            <div className="flex items-center space-x-3 pl-4 border-l border-slate-100">
               <div className="text-right hidden sm:block">
                  <p className="text-xs font-black text-slate-900 leading-none">Admin Dept</p>
                  <p className="text-[10px] font-bold text-slate-400 mt-0.5">Milan Corp</p>
               </div>
               <div className="h-10 w-10 rounded-2xl bg-indigo-600 flex items-center justify-center text-white font-black text-xs shadow-lg shadow-indigo-100">AD</div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-10 flex flex-col relative bg-slate-50/50">
          {/* Executive Overview Cards */}
          <div className={`grid grid-cols-1 md:grid-cols-3 gap-8 transition-all duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] ${showTable ? 'opacity-100 mb-10 shrink-0' : 'flex-1 items-center pb-24'}`}>
            <GraphCard 
              label="Stuck Accounts" 
              value={stats.critical} 
              sub="Immediate Demand Required" 
              color="rose" 
              active={activeFilter === 'CRITICAL'} 
              onClick={() => handleCardClick('CRITICAL')}
              isMinimized={showTable}
            />
            <GraphCard 
              label="Legal Escalations" 
              value={stats.legal} 
              sub="Active Court Pipeline" 
              color="indigo" 
              active={activeFilter === 'LEGAL'} 
              onClick={() => handleCardClick('LEGAL')}
              isMinimized={showTable}
            />
            <GraphCard 
              label="Active Recovery" 
              value={stats.recovery} 
              sub="Standard Payment Plans" 
              color="emerald" 
              active={activeFilter === 'RECOVERY'} 
              onClick={() => handleCardClick('RECOVERY')}
              isMinimized={showTable}
            />
          </div>

          {/* Sliding Table Container */}
          <AnimatePresence>
            {showTable && (
              <motion.div 
                initial={{ y: 50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 120 }}
                className="flex-1 bg-white rounded-[3rem] border border-slate-200 shadow-2xl shadow-slate-200/50 flex flex-col overflow-hidden min-h-[400px]"
              >
                <div className="px-10 py-8 border-b border-slate-100 flex items-center justify-between bg-white">
                  <div className="flex items-center space-x-4">
                    <h2 className="text-xl font-black tracking-tight text-slate-900">{activeFilter === 'ALL' ? 'Registry' : activeFilter} Master List</h2>
                    <span className="px-4 py-1.5 bg-indigo-50 rounded-full text-[11px] font-black text-indigo-600 border border-indigo-100">
                      {filteredBorrowers.length} Active Cases
                    </span>
                  </div>
                  <button onClick={() => { setShowTable(false); setActiveFilter('ALL'); }} className="w-12 h-12 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all group">
                    <ArrowRight className="rotate-90 text-slate-500 group-hover:text-slate-900" size={24} />
                  </button>
                </div>
                
                <div className="flex-1 overflow-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50/50 sticky top-0 z-20 border-b border-slate-100">
                      <tr className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        <th className="px-10 py-6">Borrower Identity</th>
                        <th className="px-10 py-6">Pipeline State</th>
                        <th className="px-10 py-6">Total Exposure</th>
                        <th className="px-10 py-6 text-right">Engagement</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredBorrowers.map(b => (
                        <tr 
                          key={b.id} 
                          onClick={() => setSelectedId(b.id)}
                          className={`group hover:bg-indigo-50/40 cursor-pointer transition-all ${selectedId === b.id ? 'bg-indigo-50/60' : ''}`}
                        >
                          <td className="px-10 py-7">
                            <div className="flex items-center space-x-4">
                              <div className="w-12 h-12 rounded-[1.25rem] bg-slate-100 group-hover:bg-white flex items-center justify-center font-black text-slate-400 text-sm border-2 border-transparent transition-all">
                                {b.fullName.split(' ').map(n => n[0]).join('')}
                              </div>
                              <div>
                                <p className="text-sm font-black text-slate-900 leading-tight">{b.fullName}</p>
                                <p className="text-[10px] text-slate-400 font-bold tracking-wider mt-0.5">{b.loanId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-10 py-7">
                            <span className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider border ${STATUS_COLORS[b.status] || ''}`}>
                              {STATUS_LABELS[b.status]}
                            </span>
                          </td>
                          <td className="px-10 py-7">
                            <p className="text-sm font-black text-slate-900">${b.outstandingBalance.toLocaleString()}</p>
                            <p className="text-[10px] text-slate-500 font-bold mt-0.5 italic">{b.daysInStatus}d in queue</p>
                          </td>
                          <td className="px-10 py-7 text-right">
                             <div className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                <ArrowUpRight size={20} />
                             </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Detail Workspace Panel */}
      <AnimatePresence>
        {selectedId && (
          <SlideOver 
            borrower={borrowers.find(b => b.id === selectedId)!} 
            logs={logs.filter(l => l.borrowerId === selectedId)}
            onClose={() => setSelectedId(null)}
            onStatusUpdate={updateStatus}
            onActionRecord={recordAction}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarItem({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center space-x-4 px-5 py-4 rounded-2xl transition-all duration-300 group ${active ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-100' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}`}
    >
      <span className={`transition-transform duration-300 ${active ? 'text-white' : 'text-slate-400 group-hover:scale-110'}`}>{icon}</span>
      <span className="hidden lg:block text-sm font-bold tracking-tight">{label}</span>
    </button>
  );
}

function GraphCard({ label, value, sub, color, active, onClick, isMinimized }: { label: string, value: number, sub: string, color: string, active: boolean, onClick: () => void, isMinimized: boolean }) {
  const colorMap = {
    rose: 'bg-rose-600 text-white shadow-rose-100',
    indigo: 'bg-indigo-600 text-white shadow-indigo-100',
    emerald: 'bg-emerald-600 text-white shadow-emerald-100'
  };

  return (
    <motion.div 
      layout
      onClick={onClick}
      className={`cursor-pointer rounded-[3.5rem] border-2 flex flex-col justify-between transition-all duration-500 ease-out group relative overflow-hidden ${isMinimized ? 'h-36 p-8' : 'h-[320px] p-12 shadow-sm hover:shadow-2xl hover:-translate-y-2'} ${active ? 'bg-white border-indigo-600' : 'bg-white border-slate-100'}`}
    >
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className={`text-[10px] font-black uppercase tracking-[0.2em] ${active ? 'text-indigo-600' : 'text-slate-400'}`}>{label}</p>
          <h3 className={`font-black tracking-tighter text-slate-900 ${isMinimized ? 'text-4xl mt-1' : 'text-7xl mt-4'}`}>{value}</h3>
        </div>
        {!isMinimized && (
          <div className={`w-16 h-16 rounded-3xl flex items-center justify-center ${colorMap[color as keyof typeof colorMap]} shadow-lg group-hover:scale-110 transition-transform duration-500`}>
            {color === 'rose' && <AlertCircle size={32} />}
            {color === 'indigo' && <ShieldAlert size={32} />}
            {color === 'emerald' && <TrendingUp size={32} />}
          </div>
        )}
      </div>
      <div className="relative z-10 flex items-center justify-between">
         <p className={`text-xs font-bold tracking-tight ${active ? 'text-indigo-500' : 'text-slate-500'} ${isMinimized ? '' : 'mt-auto'}`}>{sub}</p>
         {isMinimized && (
           <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colorMap[color as keyof typeof colorMap]} group-hover:scale-110 transition-all`}>
              <ArrowRight size={14} className="-rotate-45" />
           </div>
         )}
      </div>
      
      {!isMinimized && (
        <div className="absolute -right-16 -bottom-16 w-56 h-56 bg-slate-50 rounded-full group-hover:scale-150 transition-transform duration-1000 pointer-events-none opacity-40 blur-3xl" />
      )}
    </motion.div>
  );
}

function SlideOver({ borrower, logs, onClose, onStatusUpdate, onActionRecord }: { borrower: Borrower, logs: ActionLog[], onClose: () => void, onStatusUpdate: (id: string, s: WorkflowStatus) => void, onActionRecord: (bid: string, type: ActionLog['actionType'], notes: string) => void }) {
  const [activeTab, setActiveTab] = useState<'DETAILS' | 'HISTORY' | 'TACTICS'>('DETAILS');
  const [aiStrategy, setAiStrategy] = useState<any>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [communicationChannel, setCommunicationChannel] = useState<'EMAIL' | 'SMS'>('EMAIL');
  const [draftMessage, setDraftMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    setDraftMessage('');
    const fetchAi = async () => {
      setLoadingAi(true);
      const res = await getCollectionStrategy(borrower, logs);
      setAiStrategy(res);
      if (res && res.messageTemplate) {
        setDraftMessage(res.messageTemplate);
      }
      setLoadingAi(false);
    };
    fetchAi();
  }, [borrower.id]);

  const nextStatus = STATUS_FLOW[borrower.status]?.[0];

  const handleGeneratePdf = async () => {
    setIsGeneratingPdf(true);
    try {
      const isFinal = borrower.status === WorkflowStatus.SECOND_DEMAND;
      const doc = React.createElement(DemandLetterPDF, {
        borrowerName: borrower.fullName,
        loanId: borrower.loanId,
        outstandingBalance: borrower.outstandingBalance,
        currentDate: new Date().toLocaleDateString(),
        isFinalNotice: isFinal
      });
      
      const blob = await pdf(doc).toBlob();
      const fileName = `${isFinal ? 'FINAL_DEMAND' : '1ST_DEMAND'}_${borrower.fullName.replace(/\s+/g, '_')}.pdf`;
      
      const saveAs = (FileSaver as any).saveAs || FileSaver;
      if (typeof saveAs === 'function') {
        saveAs(blob, fileName);
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      
      onActionRecord(borrower.id, 'LETTER', `Generated ${isFinal ? 'Final' : 'First'} Demand PDF.`);
    } catch (e) {
      console.error("PDF Generation Failed", e);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSendMessage = () => {
    if (!draftMessage) return;
    setIsSending(true);
    setTimeout(() => {
        onActionRecord(
            borrower.id, 
            communicationChannel === 'EMAIL' ? 'EMAIL' : 'SMS', 
            `Sent ${communicationChannel}: "${draftMessage.substring(0, 40)}${draftMessage.length > 40 ? '...' : ''}"`
        );
        setIsSending(false);
    }, 800);
  };

  const showPdfButton = [WorkflowStatus.DEMAND_QUEUE, WorkflowStatus.FIRST_DEMAND, WorkflowStatus.SECOND_DEMAND].includes(borrower.status);

  return (
    <motion.aside 
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 35, stiffness: 250 }}
      className="fixed right-0 top-0 bottom-0 w-full lg:w-[540px] bg-white border-l border-slate-200 z-[60] shadow-2xl flex flex-col"
    >
      {/* Workspace Header */}
      <div className="p-10 flex items-center justify-between border-b border-slate-100 bg-white/95 backdrop-blur-sm sticky top-0 z-10 shrink-0">
        <div className="flex items-center space-x-6">
          <button onClick={onClose} className="w-11 h-11 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-2xl transition-all text-slate-500 hover:text-slate-900">
            <ArrowRight size={22} />
          </button>
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-900 leading-none">Workspace</h2>
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mt-2 leading-none">{borrower.loanId}</p>
          </div>
        </div>
        <span className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] border ${STATUS_COLORS[borrower.status] || ''}`}>
          {STATUS_LABELS[borrower.status]}
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-100 px-10 bg-slate-50 shrink-0">
        <DetailTab active={activeTab === 'DETAILS'} onClick={() => setActiveTab('DETAILS')} label="Case Details" />
        <DetailTab active={activeTab === 'TACTICS'} onClick={() => setActiveTab('TACTICS')} label="Milan Intelligence" />
        <DetailTab active={activeTab === 'HISTORY'} onClick={() => setActiveTab('HISTORY')} label="Audit Ledger" />
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-10 pb-44 space-y-14">
        <AnimatePresence mode="wait">
          {activeTab === 'DETAILS' && (
            <motion.div key="details" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-14">
              <section className="text-center">
                <div className="w-32 h-32 mx-auto rounded-[3.5rem] bg-indigo-600 flex items-center justify-center text-white text-6xl font-black shadow-3xl shadow-indigo-200 mb-8 border-[6px] border-white">
                  {borrower.fullName.split(' ').map(n => n[0]).join('')}
                </div>
                <h3 className="text-3xl font-black tracking-tight text-slate-900">{borrower.fullName}</h3>
                <div className="flex items-center justify-center space-x-4 mt-5">
                  <span className="text-[11px] font-black text-slate-500 bg-slate-100 px-4 py-2 rounded-2xl flex items-center space-x-2 border border-slate-200/50">
                    <Home size={14} className="text-indigo-600" />
                    <span className="uppercase tracking-widest">Verified Residence</span>
                  </span>
                  <span className={`text-[11px] font-black px-4 py-2 rounded-2xl flex items-center space-x-2 border uppercase tracking-widest ${borrower.hasDisclosure ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                    {borrower.hasDisclosure ? <CheckCircle2 size={14} /> : <AlertCircle size={14} />}
                    <span>{borrower.hasDisclosure ? 'Disclosure OK' : 'No Disclosure'}</span>
                  </span>
                </div>
              </section>

              <section className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-10">
                    <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Pipeline Progression</h4>
                    <Activity size={20} className="text-indigo-500" />
                  </div>
                  
                  <div className="space-y-6">
                    {Object.keys(STATUS_LABELS).map((status, idx) => {
                      const statusArr = Object.keys(STATUS_LABELS);
                      const statusIdx = statusArr.indexOf(status);
                      const currentIdx = statusArr.indexOf(borrower.status);
                      const isCompleted = statusIdx < currentIdx;
                      const isCurrent = status === borrower.status;
                      
                      if (statusIdx < currentIdx - 1 || statusIdx > currentIdx + 2) return null;
                      
                      return (
                        <div key={status} className="flex items-center space-x-6">
                          <div className={`w-4 h-4 rounded-full border-2 transition-all ${
                            isCurrent ? 'bg-indigo-500 border-white ring-4 ring-indigo-500/40' : 
                            isCompleted ? 'bg-emerald-500 border-emerald-500' : 'bg-slate-700 border-slate-700'
                          }`} />
                          <span className={`text-[13px] font-black tracking-widest uppercase transition-colors ${isCurrent ? 'text-white' : 'text-slate-500'}`}>
                            {STATUS_LABELS[status as WorkflowStatus]}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {nextStatus && (
                    <button 
                      onClick={() => onStatusUpdate(borrower.id, nextStatus)}
                      className="w-full mt-14 bg-indigo-600 hover:bg-indigo-500 py-5 rounded-[2rem] font-black text-[11px] uppercase tracking-[0.25em] transition-all flex items-center justify-center space-x-3 group shadow-xl shadow-indigo-900/50"
                    >
                      <span>Escalate to {STATUS_LABELS[nextStatus]}</span>
                      <ChevronRight size={20} className="group-hover:translate-x-1.5 transition-transform" />
                    </button>
                  )}
                </div>
                <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
              </section>

              <div className="grid grid-cols-2 gap-8">
                <ActionBtn icon={<Phone size={24} />} label="Log Call" desc="Add borrower conversation logs" onClick={() => onActionRecord(borrower.id, 'CALL', 'Spoke with borrower regarding balance.')} />
                <ActionBtn icon={<MessageSquare size={24} />} label="Log SMS" desc="Add outbound text audit" onClick={() => onActionRecord(borrower.id, 'SMS', 'Text reminder sent.')} />
              </div>
            </motion.div>
          )}

          {activeTab === 'TACTICS' && (
            <motion.div key="tactics" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
              <div className="flex items-center justify-between px-2">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] flex items-center space-x-3">
                  <Sparkles size={18} className="text-indigo-500" />
                  <span>Tactical Intelligence (AI)</span>
                </h4>
                <button 
                  onClick={() => {
                    setAiStrategy(null);
                    setLoadingAi(true);
                    getCollectionStrategy(borrower, logs).then(s => {
                      setAiStrategy(s);
                      if (s && s.messageTemplate) setDraftMessage(s.messageTemplate);
                      setLoadingAi(false);
                    });
                  }}
                  className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-2xl transition-colors text-slate-400"
                >
                  <RefreshCw size={18} className={loadingAi ? 'animate-spin' : ''} />
                </button>
              </div>

              {aiStrategy ? (
                <>
                  <div className={`p-10 rounded-[3rem] border-2 shadow-sm ${aiStrategy.riskLevel === 'Critical' ? 'bg-rose-50 border-rose-100' : 'bg-indigo-50 border-indigo-100'}`}>
                    <div className="flex items-center justify-between mb-6">
                      <p className="text-[11px] font-black text-slate-900 uppercase tracking-widest">Case Risk Index: {aiStrategy.riskLevel || 'N/A'}</p>
                      <AlertCircle size={22} className={aiStrategy.riskLevel === 'Critical' ? 'text-rose-500' : 'text-indigo-500'} />
                    </div>
                    <p className="text-sm font-semibold leading-relaxed italic text-slate-700">"{aiStrategy.riskAnalysis || ''}"</p>
                  </div>

                  <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl">
                    <p className="text-[10px] font-black text-emerald-400 uppercase mb-6 tracking-[0.3em]">AI Optimized Tactic</p>
                    <p className="text-lg font-black mb-10 leading-snug tracking-tight text-white/95">{aiStrategy.suggestedTactic || ''}</p>
                    <div className="relative">
                      <div className="p-8 bg-white/5 rounded-3xl font-mono text-[12px] text-slate-300 border border-white/10 leading-relaxed whitespace-pre-wrap">
                        {aiStrategy.messageTemplate || ''}
                      </div>
                      <button 
                        onClick={() => navigator.clipboard.writeText(aiStrategy.messageTemplate || '')}
                        className="absolute top-6 right-6 p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-white/70 hover:text-white"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-slate-100">
                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-6 px-2 flex items-center space-x-3">
                      <Send size={18} className="text-indigo-500" />
                      <span>Execute Engagement</span>
                    </h4>

                    <div className="bg-white border-2 border-slate-100 rounded-[3rem] p-8 shadow-sm">
                      <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-6">
                         <button 
                             onClick={() => setCommunicationChannel('EMAIL')}
                             className={`flex-1 py-3.5 rounded-[1.125rem] text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-3 ${communicationChannel === 'EMAIL' ? 'bg-white text-indigo-600 shadow-md shadow-indigo-100/50 border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}
                         >
                             <Mail size={16} />
                             <span>Email Channel</span>
                         </button>
                         <button 
                             onClick={() => setCommunicationChannel('SMS')}
                             className={`flex-1 py-3.5 rounded-[1.125rem] text-[11px] font-black uppercase tracking-widest transition-all flex items-center justify-center space-x-3 ${communicationChannel === 'SMS' ? 'bg-white text-indigo-600 shadow-md shadow-indigo-100/50 border border-slate-100' : 'text-slate-500 hover:text-slate-700'}`}
                         >
                             <MessageSquare size={16} />
                             <span>SMS Channel</span>
                         </button>
                      </div>

                      <div className="relative mb-6">
                        <textarea 
                            value={draftMessage}
                            onChange={(e) => setDraftMessage(e.target.value)}
                            className="w-full bg-slate-50 border-2 border-slate-100 rounded-3xl p-6 text-sm font-semibold text-slate-700 min-h-[160px] focus:ring-4 focus:ring-indigo-500/5 focus:border-indigo-500 outline-none resize-none transition-all placeholder:text-slate-400"
                            placeholder={loadingAi ? "Analyzing strategy..." : "Draft response here..."}
                        />
                      </div>

                      <div className="flex space-x-4">
                        <button 
                            onClick={handleSendMessage}
                            disabled={!draftMessage || isSending}
                            className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-3xl text-[11px] font-black uppercase tracking-[0.2em] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl shadow-indigo-200"
                        >
                            {isSending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                            <span>Push To Borrower</span>
                        </button>
                        <button 
                            onClick={() => navigator.clipboard.writeText(draftMessage)}
                            disabled={!draftMessage}
                            className="w-16 flex items-center justify-center bg-slate-100 border border-slate-200 hover:bg-white hover:border-indigo-500 hover:text-indigo-600 text-slate-500 rounded-3xl transition-all disabled:opacity-50"
                        >
                            <Copy size={20} />
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="p-24 border-[4px] border-dashed border-slate-100 rounded-[4rem] text-center">
                  <Loader2 size={40} className="mx-auto mb-6 text-indigo-200 animate-spin" />
                  <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.3em]">Calibrating Models...</p>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'HISTORY' && (
            <motion.div key="history" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] px-2">Compliance Audit Trail</h4>
              <div className="space-y-6 relative before:absolute before:left-5 before:top-4 before:bottom-4 before:w-0.5 before:bg-slate-100">
                {logs.length === 0 ? (
                  <div className="pl-14 py-16">
                    <p className="text-sm font-bold text-slate-300">Operational ledger is currently empty.</p>
                  </div>
                ) : (
                  logs.map((log) => (
                    <div key={log.id} className="relative pl-14 group">
                      <div className="absolute left-3 top-5 w-4 h-4 rounded-full bg-white border-[4px] border-slate-200 group-hover:border-indigo-600 transition-colors z-10" />
                      <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 group-hover:border-indigo-100 group-hover:bg-white transition-all shadow-sm group-hover:shadow-lg group-hover:-translate-y-1">
                        <div className="flex justify-between items-center mb-4">
                          <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-lg ${log.actionType === 'STATUS_CHANGE' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                            {log.actionType}
                          </span>
                          <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{log.createdAt || ''}</span>
                        </div>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">{log.notes || ''}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Action Dock */}
      <div className="absolute bottom-0 left-0 right-0 p-10 bg-gradient-to-t from-white via-white to-white/0 pointer-events-none shrink-0">
        <div className="bg-slate-900 rounded-[3rem] p-8 flex items-center justify-between text-white shadow-3xl pointer-events-auto border border-white/5 ring-4 ring-slate-900/10">
          <div className="pl-6">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.25em] mb-1.5">Net Principal Exposure</p>
            <p className="text-3xl font-black text-white leading-none tracking-tight">${borrower.outstandingBalance.toLocaleString()}</p>
          </div>
          
          {showPdfButton ? (
            <button 
              onClick={handleGeneratePdf}
              disabled={isGeneratingPdf}
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.25em] transition-all flex items-center space-x-4 shadow-2xl shadow-indigo-900/60 disabled:opacity-50"
            >
              {isGeneratingPdf ? <Loader2 size={18} className="animate-spin" /> : <Download size={18} />}
              <span>Generate Compliance PDF</span>
            </button>
          ) : (
            <button className="bg-white text-slate-900 px-10 py-5 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.25em] hover:bg-indigo-50 transition-all shadow-xl shadow-slate-900/20">
              Initiate Settlement Final
            </button>
          )}
        </div>
      </div>
    </motion.aside>
  );
}

function DetailTab({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-7 text-[10px] font-black uppercase tracking-[0.25em] transition-all border-b-4 relative ${active ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
    >
      {label}
      {active && <motion.div layoutId="activeTabUnderline" className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-600 blur-[2px] opacity-30" />}
    </button>
  );
}

function ActionBtn({ icon, label, desc, onClick }: { icon: React.ReactNode, label: string, desc: string, onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div className="relative">
      <button 
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onClick={onClick}
        className="w-full bg-slate-50 border-2 border-slate-100 p-10 rounded-[3rem] flex flex-col items-center justify-center group hover:bg-indigo-50 hover:border-indigo-200 transition-all shadow-sm hover:shadow-xl hover:-translate-y-1.5"
      >
        <div className="text-slate-400 group-hover:text-indigo-600 mb-6 transition-all duration-300 group-hover:scale-125">{icon}</div>
        <span className="text-[11px] font-black uppercase tracking-widest text-slate-600 group-hover:text-indigo-950">{label}</span>
      </button>
      
      <AnimatePresence>
        {hovered && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 5, scale: 0.95 }}
            className="absolute -top-20 left-1/2 -translate-x-1/2 px-6 py-4 bg-slate-900 text-white text-[11px] font-bold rounded-[1.25rem] shadow-3xl z-50 w-52 text-center pointer-events-none ring-4 ring-white/5"
          >
            {desc}
            <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-slate-900 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
