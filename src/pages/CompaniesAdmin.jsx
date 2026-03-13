import React, { useEffect, useState } from 'react';
import { Building2, Plus, Pencil, CheckCircle2 } from 'lucide-react';
import { companiesApi } from '../services/api';

const CompaniesAdmin = () => {
  const [companies, setCompanies] = useState([]);
  const [form, setForm] = useState({ name: '', is_active: true });
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [editingCompany, setEditingCompany] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', is_active: true });
  const [successMessage, setSuccessMessage] = useState('');

  const loadCompanies = async () => {
    try {
      const data = await companiesApi.list();
      setCompanies(data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao carregar empresas.');
    }
  };

  useEffect(() => {
    loadCompanies();
  }, []);

  const handleCreate = async () => {
    if (!form.name.trim()) return;
    try {
      await companiesApi.create({
        name: form.name.trim(),
        is_active: form.is_active,
      });
      setForm({ name: '', is_active: true });
      await loadCompanies();
    } catch (err) {
      setError(err.message || 'Erro ao criar empresa.');
    }
  };

  const openEdit = (company) => {
    setEditingCompany(company);
    setEditForm({
      name: company.name || '',
      is_active: !!company.is_active,
    });
    setError('');
  };

  const handleSaveEdit = async () => {
    if (!editingCompany) return;
    if (!editForm.name.trim()) {
      setError('Nome da empresa é obrigatório.');
      return;
    }

    try {
      setUpdatingId(editingCompany.id);
      await companiesApi.update(editingCompany.id, {
        name: editForm.name.trim(),
        is_active: editForm.is_active,
      });
      setSuccessMessage(`Empresa "${editForm.name}" atualizada com sucesso.`);
      setEditingCompany(null);
      await loadCompanies();
    } catch (err) {
      setError(err.message || 'Erro ao editar empresa.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (company) => {
    try {
      setUpdatingId(company.id);
      await companiesApi.update(company.id, { is_active: !company.is_active });
      setSuccessMessage(`Empresa ${company.name} agora está ${company.is_active ? 'inativa' : 'ativa'}.`);
      await loadCompanies();
    } catch (err) {
      setError(err.message || 'Erro ao atualizar status da empresa.');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Criar empresa</h1>
        <p className="text-slate-500 mt-1">Cadastro de empresas no mesmo banco, com isolamento por empresa.</p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">{error}</div>}
      {successMessage && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700 flex items-center gap-2">
          <CheckCircle2 size={16} />
          {successMessage}
        </div>
      )}

      <div className="bg-white shadow-soft rounded-2xl border border-slate-100 p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          placeholder="Nome da empresa"
          value={form.name}
          onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
        />
        <div className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
          <label className="text-sm text-slate-600">Empresa ativa</label>
          <input
            type="checkbox"
            checked={form.is_active}
            onChange={(e) => setForm((prev) => ({ ...prev, is_active: e.target.checked }))}
          />
        </div>
      </div>

      <button
        onClick={handleCreate}
        className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/30 font-medium flex items-center gap-2"
      >
        <Plus size={18} />
        Criar empresa
      </button>

      <div className="bg-white shadow-soft rounded-2xl border border-slate-100 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Empresa</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Criada em</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {companies.map((company) => (
              <tr key={company.id}>
                <td className="px-6 py-4 text-sm font-medium text-slate-800 flex items-center gap-2">
                  <Building2 size={16} className="text-slate-400" />
                  {company.name}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs ${company.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {company.is_active ? 'Ativa' : 'Inativa'}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-slate-600">{new Date(company.created_at).toLocaleString('pt-BR')}</td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => openEdit(company)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 transition flex items-center gap-1"
                    >
                      <Pencil size={12} />
                      Editar
                    </button>
                    <button
                      onClick={() => handleToggleActive(company)}
                      disabled={updatingId === company.id}
                      className={`px-3 py-1.5 text-xs rounded-lg border transition ${company.is_active
                        ? 'border-rose-200 text-rose-700 hover:bg-rose-50'
                        : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'} disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {updatingId === company.id
                        ? 'Atualizando...'
                        : company.is_active
                          ? 'Inativar'
                          : 'Ativar'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingCompany && (
        <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white rounded-2xl border border-slate-100 shadow-xl p-6 space-y-4">
            <h3 className="text-xl font-bold text-slate-900">Editar empresa</h3>
            <div className="grid grid-cols-1 gap-3">
              <input
                className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
                value={editForm.name}
                placeholder="Nome da empresa"
                onChange={(e) => setEditForm((prev) => ({ ...prev, name: e.target.value }))}
              />
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, is_active: e.target.checked }))}
                />
                Empresa ativa
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingCompany(null)}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={updatingId === editingCompany.id}
                className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {updatingId === editingCompany.id ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompaniesAdmin;
