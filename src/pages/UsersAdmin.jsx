import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Save, X } from 'lucide-react';
import { companiesApi, usersApi } from '../services/api';

const ROLE_LABELS = {
  super_admin: 'Super Admin',
  company_admin: 'Admin da Empresa',
  user: 'Funcionário',
};

const UsersAdmin = () => {
  const role = localStorage.getItem('userRole') || 'user';
  const myCompanyId = localStorage.getItem('companyId');
  const canChooseRole = role === 'super_admin';

  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState(myCompanyId || '');
  const [form, setForm] = useState({ email: '', password: '', role: 'user', company_id: myCompanyId || '' });
  const [editingUserId, setEditingUserId] = useState(null);
  const [editForm, setEditForm] = useState({ role: 'user', company_id: '' });
  const [error, setError] = useState('');

  const getRoleLabel = (value) => ROLE_LABELS[value] || value;

  const loadCompanies = async () => {
    if (role !== 'super_admin') return;
    const data = await companiesApi.list();
    setCompanies(data || []);
    if (!selectedCompanyId && data?.length) {
      setSelectedCompanyId(String(data[0].id));
      setForm((prev) => ({ ...prev, company_id: String(data[0].id) }));
    }
  };

  const loadUsers = async () => {
    try {
      const companyIdParam = role === 'super_admin' ? (selectedCompanyId || undefined) : (myCompanyId || undefined);
      const data = await usersApi.list(companyIdParam);
      setUsers(data || []);
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao carregar usuários.');
    }
  };

  useEffect(() => {
    const init = async () => {
      try {
        await loadCompanies();
        await loadUsers();
      } catch (err) {
        setError(err.message || 'Erro ao inicializar usuários.');
      }
    };
    init();
  }, []);

  useEffect(() => {
    loadUsers();
  }, [selectedCompanyId]);

  const handleCreate = async () => {
    if (!form.email.trim() || !form.password.trim()) return;
    if (role === 'super_admin' && form.role !== 'super_admin' && !form.company_id) {
      setError('Selecione uma empresa para criar usuário/admin da empresa.');
      return;
    }
    try {
      const payload = {
        email: form.email.trim(),
        password: form.password,
        role: canChooseRole ? form.role : 'user',
        company_id: form.role === 'super_admin' ? null : Number(role === 'super_admin' ? form.company_id : myCompanyId),
      };
      await usersApi.create(payload);
      setForm((prev) => ({ ...prev, email: '', password: '' }));
      await loadUsers();
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao criar usuário.');
    }
  };

  const roleOptions = role === 'super_admin'
    ? ['super_admin', 'company_admin', 'user']
    : ['user'];

  const startEditing = (user) => {
    setEditingUserId(user.id);
    setEditForm({
      role: user.role,
      company_id: user.company_id ? String(user.company_id) : '',
    });
  };

  const cancelEditing = () => {
    setEditingUserId(null);
    setEditForm({ role: 'user', company_id: '' });
  };

  const handleSaveEdit = async (user) => {
    if (editForm.role !== 'super_admin' && !editForm.company_id) {
      setError('Selecione uma empresa para cargos de empresa.');
      return;
    }

    try {
      const payload = {
        role: editForm.role,
        company_id: editForm.role === 'super_admin' ? null : Number(editForm.company_id),
      };
      await usersApi.update(user.id, payload);
      await loadUsers();
      cancelEditing();
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao atualizar usuário.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Criar usuário</h1>
        <p className="text-slate-500 mt-1">
          {role === 'super_admin' ? 'Gerencie usuários por empresa e cargo.' : 'Crie funcionários da sua empresa.'}
        </p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">{error}</div>}

      <div className="bg-white shadow-soft rounded-2xl border border-slate-100 p-6 grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
        />
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          placeholder="Senha"
          type="password"
          value={form.password}
          onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
        />
        {canChooseRole ? (
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
            value={form.role}
            onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value }))}
          >
            {roleOptions.map((item) => (
              <option key={item} value={item}>{getRoleLabel(item)}</option>
            ))}
          </select>
        ) : (
          <input className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3" value={getRoleLabel('user')} disabled />
        )}
        {role === 'super_admin' ? (
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
            value={form.company_id}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, company_id: e.target.value }));
              setSelectedCompanyId(e.target.value);
            }}
            disabled={form.role === 'super_admin'}
          >
            <option value="">Selecione empresa</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>{company.name}</option>
            ))}
          </select>
        ) : (
          <input className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3" value={localStorage.getItem('companyName') || 'Minha Empresa'} disabled />
        )}
      </div>

      <button
        onClick={handleCreate}
        className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/30 font-medium flex items-center gap-2"
      >
        <Plus size={18} />
        Criar usuário
      </button>

      <div className="bg-white shadow-soft rounded-2xl border border-slate-100 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Cargo</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Empresa</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              {role === 'super_admin' && (
                <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Ações</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((user) => (
              <tr key={user.id}>
                <td className="px-6 py-4 text-sm font-medium text-slate-800">{user.email}</td>
                <td className="px-6 py-4 text-sm text-slate-700">
                  {editingUserId === user.id ? (
                    <select
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      value={editForm.role}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, role: e.target.value }))}
                    >
                      {roleOptions.map((item) => (
                        <option key={item} value={item}>{getRoleLabel(item)}</option>
                      ))}
                    </select>
                  ) : (
                    getRoleLabel(user.role)
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-slate-700">
                  {editingUserId === user.id ? (
                    <select
                      className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2"
                      value={editForm.company_id}
                      onChange={(e) => setEditForm((prev) => ({ ...prev, company_id: e.target.value }))}
                      disabled={editForm.role === 'super_admin'}
                    >
                      <option value="">Selecione empresa</option>
                      {companies.map((company) => (
                        <option key={company.id} value={company.id}>{company.name}</option>
                      ))}
                    </select>
                  ) : (
                    user.company_name || '-'
                  )}
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className={`px-2 py-1 rounded-full text-xs ${user.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {user.is_active ? 'Ativo' : 'Inativo'}
                  </span>
                </td>
                {role === 'super_admin' && (
                  <td className="px-6 py-4 text-sm">
                    {editingUserId === user.id ? (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSaveEdit(user)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-white hover:bg-emerald-700"
                        >
                          <Save size={14} />
                          Salvar
                        </button>
                        <button
                          onClick={cancelEditing}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-200 px-3 py-1.5 text-slate-700 hover:bg-slate-300"
                        >
                          <X size={14} />
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEditing(user)}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-3 py-1.5 text-slate-700 hover:bg-slate-200"
                      >
                        <Pencil size={14} />
                        Editar
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default UsersAdmin;
