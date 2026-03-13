import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { reportsApi } from '../services/api';

const Card = ({ title, value, tone }) => (
  <div className={`rounded-2xl border p-6 ${tone}`}>
    <p className="text-sm font-medium">{title}</p>
    <p className="text-3xl font-bold mt-2">{value}</p>
  </div>
);

const AdminReports = () => {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      try {
        const data = await reportsApi.adminSummary();
        setSummary(data);
        setError('');
      } catch (err) {
        setError(err.message || 'Erro ao carregar relatório administrativo.');
      }
    };

    load();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Lock className="text-amber-600" size={24} />
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Relatório administrativo</h1>
          <p className="text-slate-500 mt-1">Acesso bloqueado para outros cargos. Visão de ativos/inativos.</p>
        </div>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">{error}</div>}

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="Usuários ativos" value={summary.users_active} tone="bg-emerald-50 border-emerald-100 text-emerald-800" />
          <Card title="Usuários inativos" value={summary.users_inactive} tone="bg-rose-50 border-rose-100 text-rose-800" />
          <Card title="Empresas ativas" value={summary.companies_active} tone="bg-blue-50 border-blue-100 text-blue-800" />
          <Card title="Empresas inativas" value={summary.companies_inactive} tone="bg-amber-50 border-amber-100 text-amber-800" />
        </div>
      )}
    </div>
  );
};

export default AdminReports;
