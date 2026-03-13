import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, Circle, Plus, Trash2 } from 'lucide-react';
import { activitiesApi, tasksApi, usersApi } from '../services/api';

const PRIORITY_LABEL = {
  low: 'Baixa',
  medium: 'Media',
  high: 'Alta',
};

const STATUS_META = {
  open: { label: 'Aberta', badgeClass: 'bg-amber-100 text-amber-700' },
  in_progress: { label: 'Em andamento', badgeClass: 'bg-sky-100 text-sky-700' },
  done: { label: 'Concluida', badgeClass: 'bg-emerald-100 text-emerald-700' },
  canceled: { label: 'Cancelada', badgeClass: 'bg-slate-200 text-slate-700' },
};

const Tasks = () => {
  const role = localStorage.getItem('userRole') || 'user';
  const canAssign = role === 'company_admin' || role === 'super_admin';
  const companyId = localStorage.getItem('selectedCompanyId') || localStorage.getItem('companyId') || undefined;
  const needsCompanySelection = role === 'super_admin' && !companyId;

  const [tasks, setTasks] = useState([]);
  const [teamUsers, setTeamUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    priority: 'medium',
    due_date: '',
    responsible_user_id: '',
  });

  const usersById = useMemo(
    () => Object.fromEntries((teamUsers || []).map((user) => [user.id, user])),
    [teamUsers],
  );

  const canCreate = useMemo(() => {
    if (form.title.trim().length <= 2) return false;
    if (!canAssign) return true;
    return Boolean(form.responsible_user_id);
  }, [canAssign, form.responsible_user_id, form.title]);

  const logTaskActivity = useCallback(
    async (description) => {
      try {
        await activitiesApi.create(
          {
            type: 'note',
            description,
          },
          companyId,
        );
      } catch (_) {
        // Notification activity is best-effort only.
      }
    },
    [companyId],
  );

  const loadTasks = useCallback(async () => {
    const data = await tasksApi.list({ company_id: companyId });
    setTasks(data || []);
  }, [companyId]);

  const loadUsers = useCallback(async () => {
    if (!canAssign) return;
    const data = await usersApi.list(companyId);
    const activeUsers = (data || []).filter((user) => user.is_active);
    setTeamUsers(activeUsers);
  }, [canAssign, companyId]);

  useEffect(() => {
    let cancelled = false;
    const loadCurrentUser = async () => {
      try {
        const me = await usersApi.me();
        if (cancelled) return;
        setCurrentUser(me);
      } catch (_) {
        if (!cancelled) setCurrentUser(null);
      }
    };
    loadCurrentUser();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!canAssign || !teamUsers.length) return;
    setForm((prev) => {
      if (prev.responsible_user_id) return prev;
      const defaultId =
        currentUser?.id && teamUsers.some((user) => user.id === currentUser.id)
          ? String(currentUser.id)
          : String(teamUsers[0].id);
      return { ...prev, responsible_user_id: defaultId };
    });
  }, [canAssign, currentUser, teamUsers]);

  useEffect(() => {
    const initialize = async () => {
      if (needsCompanySelection) {
        setTasks([]);
        setError('Selecione uma empresa para visualizar tarefas.');
        return;
      }

      try {
        await Promise.all([loadTasks(), canAssign ? loadUsers() : Promise.resolve()]);
        setError('');
      } catch (err) {
        setError(err.message || 'Erro ao carregar tarefas.');
      }
    };
    initialize();
  }, [canAssign, loadTasks, loadUsers, needsCompanySelection]);

  const resetForm = () => {
    const defaultResponsible = canAssign
      ? String(currentUser?.id || teamUsers[0]?.id || '')
      : '';
    setForm({
      title: '',
      description: '',
      priority: 'medium',
      due_date: '',
      responsible_user_id: defaultResponsible,
    });
  };

  const handleCreate = async () => {
    if (!canCreate || needsCompanySelection) return;

    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        priority: form.priority,
        due_date: form.due_date ? new Date(form.due_date).toISOString() : null,
      };

      if (canAssign && form.responsible_user_id) {
        payload.responsible_user_id = Number(form.responsible_user_id);
      }

      const createdTask = await tasksApi.create(payload, companyId);
      await logTaskActivity(`Tarefa "${createdTask.title}" criada.`);

      if (createdTask.responsible_user_id && currentUser && createdTask.responsible_user_id !== currentUser.id) {
        const assignee =
          usersById[createdTask.responsible_user_id]?.email || `usuario #${createdTask.responsible_user_id}`;
        await logTaskActivity(`Tarefa "${createdTask.title}" atribuida para ${assignee}.`);
      }

      resetForm();
      await loadTasks();
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao criar tarefa.');
    }
  };

  const toggleDone = async (task) => {
    try {
      const nextStatus = task.status === 'done' ? 'open' : 'done';
      await tasksApi.update(task.id, { status: nextStatus }, companyId);
      await logTaskActivity(
        `Tarefa "${task.title}" marcada como ${nextStatus === 'done' ? 'concluida' : 'aberta'}.`,
      );
      await loadTasks();
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao atualizar tarefa.');
    }
  };

  const handleDelete = async (task) => {
    try {
      await tasksApi.remove(task.id, companyId);
      await logTaskActivity(`Tarefa "${task.title}" excluida.`);
      await loadTasks();
      setError('');
    } catch (err) {
      setError(err.message || 'Erro ao excluir tarefa.');
    }
  };

  const isOverdue = (task) => {
    if (!task.due_date || task.status === 'done' || task.status === 'canceled') return false;
    return new Date(task.due_date).getTime() < Date.now();
  };

  const getResponsibleLabel = (task) => {
    if (!task.responsible_user_id) return '-';
    if (currentUser?.id === task.responsible_user_id) return 'Voce';
    return usersById[task.responsible_user_id]?.email || `Usuario #${task.responsible_user_id}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Tarefas & Follow-up</h1>
        <p className="text-slate-500 mt-1">Organize pendencias comerciais com prazo e prioridade.</p>
      </div>

      {error && <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">{error}</div>}

      <div
        className={`bg-white shadow-soft rounded-2xl border border-slate-100 p-6 grid grid-cols-1 ${
          canAssign ? 'md:grid-cols-5' : 'md:grid-cols-4'
        } gap-4`}
      >
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          placeholder="Titulo da tarefa"
          value={form.title}
          onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
        />
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          placeholder="Descricao (opcional)"
          value={form.description}
          onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
        />
        <select
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          value={form.priority}
          onChange={(e) => setForm((prev) => ({ ...prev, priority: e.target.value }))}
        >
          <option value="low">Prioridade baixa</option>
          <option value="medium">Prioridade media</option>
          <option value="high">Prioridade alta</option>
        </select>
        <input
          className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
          type="datetime-local"
          value={form.due_date}
          onChange={(e) => setForm((prev) => ({ ...prev, due_date: e.target.value }))}
        />
        {canAssign && (
          <select
            className="bg-slate-50 border border-slate-200 rounded-xl px-4 py-3"
            value={form.responsible_user_id}
            onChange={(e) => setForm((prev) => ({ ...prev, responsible_user_id: e.target.value }))}
          >
            <option value="">Responsavel</option>
            {teamUsers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.email}
              </option>
            ))}
          </select>
        )}
      </div>

      <button
        onClick={handleCreate}
        disabled={!canCreate || needsCompanySelection}
        className="bg-emerald-600 text-white px-6 py-2.5 rounded-xl hover:bg-emerald-700 transition shadow-lg shadow-emerald-500/30 font-medium flex items-center gap-2 disabled:opacity-60"
      >
        <Plus size={18} />
        Criar tarefa
      </button>

      <div className="bg-white shadow-soft rounded-2xl border border-slate-100 overflow-hidden">
        <table className="min-w-full">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Titulo</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Responsavel</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Prioridade</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Prazo</th>
              <th className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">Acoes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const statusMeta = STATUS_META[task.status] || STATUS_META.open;
              return (
                <tr key={task.id}>
                  <td className="px-6 py-4 text-sm text-slate-800">
                    <div className="font-medium">{task.title}</div>
                    {task.description && <div className="text-xs text-slate-500 mt-0.5">{task.description}</div>}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">{getResponsibleLabel(task)}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">{PRIORITY_LABEL[task.priority] || task.priority}</td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {task.due_date ? (
                      <span
                        className={`inline-flex items-center gap-1 ${
                          isOverdue(task) ? 'text-rose-600 font-semibold' : ''
                        }`}
                      >
                        <CalendarClock size={14} />
                        {new Date(task.due_date).toLocaleString('pt-BR')}
                      </span>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`px-2 py-1 rounded-full text-xs ${statusMeta.badgeClass}`}>
                      {statusMeta.label}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => toggleDone(task)}
                        className="p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                        title={task.status === 'done' ? 'Marcar como aberta' : 'Marcar como concluida'}
                      >
                        {task.status === 'done' ? <Circle size={16} /> : <CheckCircle2 size={16} />}
                      </button>
                      <button
                        onClick={() => handleDelete(task)}
                        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600"
                        title="Excluir tarefa"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={6} className="px-6 py-10 text-center text-sm text-slate-500">
                  Nenhuma tarefa cadastrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Tasks;
