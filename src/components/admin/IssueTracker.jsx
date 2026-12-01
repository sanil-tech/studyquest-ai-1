import React, { useState, useEffect } from 'react';
import { getPilotIssues, createPilotIssue, updatePilotIssueStatus } from '../../services/pilotOperationsService';
import { pilotOperationsRules as rules } from '../../data/domainRules.js';
import { ShieldAlert, Plus, CheckCircle2, Clock } from 'lucide-react';

const IssueTracker = () => {
  const [issues, setIssues] = useState([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newCategory, setNewCategory] = useState(rules.issue_categories[0]);
  const [newDesc, setNewDesc] = useState('');

  useEffect(() => {
    getPilotIssues().then(setIssues);
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!newDesc.trim()) return;
    const issue = await createPilotIssue({ category: newCategory, description: newDesc });
    setIssues([issue, ...issues]);
    setNewDesc('');
    setIsAdding(false);
  };

  const handleStatusUpdate = async (id, status) => {
    await updatePilotIssueStatus(id, status);
    getPilotIssues().then(setIssues);
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Open': return <ShieldAlert className="w-4 h-4 text-rose-700" />;
      case 'Investigating': return <Clock className="w-4 h-4 text-amber-700" />;
      case 'Resolved': return <CheckCircle2 className="w-4 h-4 text-[#133E30]" />;
      default: return null;
    }
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-heading font-bold text-[#10261F] flex items-center gap-2">
          <ShieldAlert className="w-5 h-5 text-rose-700" /> Issue Tracker
        </h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1 whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Tambah
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAdd} className="mb-6 bg-[#F7F8F4] p-4 rounded-xl border border-[#DEE3D8]">
          <div className="flex flex-col gap-3">
            <select 
              value={newCategory}
              onChange={e => setNewCategory(e.target.value)}
              className="bg-white border border-[#DEE3D8] rounded-xl p-2.5 text-sm text-[#10261F] focus:outline-none focus:border-[#133E30]"
            >
              {rules.issue_categories.map(cat => <option key={cat}>{cat}</option>)}
            </select>
            <input 
              type="text"
              placeholder="Deskripsi masalah..."
              value={newDesc}
              onChange={e => setNewDesc(e.target.value)}
              className="bg-white border border-[#DEE3D8] rounded-xl p-2.5 text-sm text-[#10261F] focus:outline-none focus:border-[#133E30]"
            />
            <button type="submit" className="bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-2.5 rounded-xl text-sm whitespace-nowrap transition-colors">
              Simpan
            </button>
          </div>
        </form>
      )}

      <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
        {issues.map(issue => (
          <div key={issue.id} className="bg-[#F7F8F4] border border-[#DEE3D8] p-4 rounded-xl">
            <div className="flex justify-between items-start gap-2 mb-2">
              <span className="text-xs font-semibold text-[#586D65]">
                {issue.category}
              </span>
              <div className="flex items-center gap-2">
                {getStatusIcon(issue.status)}
                <select 
                  value={issue.status}
                  onChange={(e) => handleStatusUpdate(issue.id, e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[#3C544B] focus:outline-none cursor-pointer"
                >
                  {rules.issue_statuses.map(s => <option key={s} className="bg-white text-[#10261F]">{s}</option>)}
                </select>
              </div>
            </div>
            <p className="text-sm text-[#10261F]">{issue.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default IssueTracker;
