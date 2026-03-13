import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckSquare, Clock3 } from 'lucide-react';
import { tasksApi, usersApi } from '../services/api';

const formatDateTime = (value) => {
    if (!value) return 'Sem data';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'Sem data';
    return date.toLocaleString('pt-BR');
};

const asTimestamp = (value) => {
    const time = new Date(value).getTime();
    return Number.isNaN(time) ? 0 : time;
};

const getCompanyScope = () => localStorage.getItem('selectedCompanyId') || localStorage.getItem('companyId') || undefined;
const getReadKey = (email) => `crm:tasks:last_seen_at:${email || 'anon'}`;

const TopTasks = () => {
    const containerRef = useRef(null);
    const userEmail = localStorage.getItem('userEmail') || '';
    const [isOpen, setIsOpen] = useState(false);
    const [error, setError] = useState('');
    const [currentUser, setCurrentUser] = useState(null);
    const [items, setItems] = useState([]);
    const [lastSeenAt, setLastSeenAt] = useState(0);

    const readKey = useMemo(() => getReadKey(userEmail), [userEmail]);

    useEffect(() => {
        const saved = Number(localStorage.getItem(readKey) || 0);
        setLastSeenAt(Number.isFinite(saved) ? saved : 0);
    }, [readKey]);

    useEffect(() => {
        const loadMe = async () => {
            try {
                const me = await usersApi.me();
                setCurrentUser(me);
                setError('');
            } catch (err) {
                setError(err.message || 'Erro ao carregar tarefas.');
            }
        };
        loadMe();
    }, []);

    useEffect(() => {
        if (!currentUser) return;

        let cancelled = false;
        const loadTasks = async () => {
            try {
                const companyId = getCompanyScope();
                if (currentUser.role === 'super_admin' && !companyId) {
                    if (!cancelled) {
                        setItems([]);
                        setError('');
                    }
                    return;
                }

                const baseQuery = companyId ? { company_id: companyId } : {};
                const assignedTasks = await tasksApi.list({ ...baseQuery, responsible_user_id: currentUser.id });

                const taskItems = (assignedTasks || [])
                    .filter((task) => task.status !== 'done' && task.status !== 'canceled')
                    .map((task) => {
                        const wasAssignedByAnotherUser = task.created_by_user_id && task.created_by_user_id !== currentUser.id;
                        return {
                            id: `task-${task.id}`,
                            title: wasAssignedByAnotherUser ? 'Tarefa atribuida a voce' : 'Tarefa em andamento',
                            description: task.title,
                            occurredAt: task.updated_at || task.created_at,
                            href: '/tasks',
                            icon: CheckSquare,
                        };
                    });

                const merged = [...taskItems]
                    .sort((a, b) => asTimestamp(b.occurredAt) - asTimestamp(a.occurredAt))
                    .slice(0, 30);

                if (!cancelled) {
                    setItems(merged);
                    setError('');
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err.message || 'Erro ao carregar tarefas.');
                }
            }
        };

        loadTasks();
        const intervalId = setInterval(loadTasks, 30000);

        return () => {
            cancelled = true;
            clearInterval(intervalId);
        };
    }, [currentUser]);

    useEffect(() => {
        const onPointerDown = (event) => {
            if (!containerRef.current?.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', onPointerDown);
        return () => document.removeEventListener('mousedown', onPointerDown);
    }, []);

    const unreadCount = useMemo(
        () => items.filter((item) => asTimestamp(item.occurredAt) > lastSeenAt).length,
        [items, lastSeenAt],
    );

    const markAllAsRead = () => {
        const now = Date.now();
        setLastSeenAt(now);
        localStorage.setItem(readKey, String(now));
    };

    const handleToggle = () => {
        const opening = !isOpen;
        setIsOpen(opening);
        if (opening) {
            markAllAsRead();
        }
    };

    return (
        <div className="relative" ref={containerRef}>
            <button
                type="button"
                onClick={handleToggle}
                className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:border-slate-300 hover:text-slate-700"
                aria-label="Abrir tarefas"
            >
                <CheckSquare size={18} />
                {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-500 px-1 text-[10px] font-semibold text-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 top-12 z-40 w-[min(92vw,26rem)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                        <div>
                            <p className="text-sm font-semibold text-slate-900">Tarefas</p>
                            <p className="text-xs text-slate-500">Tarefas pendentes</p>
                        </div>
                        <button
                            type="button"
                            onClick={markAllAsRead}
                            className="text-xs font-medium text-primary-600 hover:text-primary-700"
                        >
                            Marcar lidas
                        </button>
                    </div>

                    {error && (
                        <div className="mx-4 mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-600">
                            {error}
                        </div>
                    )}

                    <div className="max-h-96 overflow-y-auto p-2">
                        {items.length === 0 ? (
                            <div className="flex flex-col items-center justify-center gap-2 px-4 py-10 text-center text-sm text-slate-500">
                                <Clock3 size={18} className="text-slate-300" />
                                Nenhuma tarefa pendente.
                            </div>
                        ) : (
                            items.map((item) => {
                                const Icon = item.icon || CheckSquare;
                                const isUnread = asTimestamp(item.occurredAt) > lastSeenAt;
                                return (
                                    <Link
                                        key={item.id}
                                        to={item.href}
                                        onClick={() => setIsOpen(false)}
                                        className={`mb-1 flex gap-3 rounded-xl px-3 py-3 transition hover:bg-slate-50 ${isUnread ? 'bg-primary-50/50' : ''
                                            }`}
                                    >
                                        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                                            <Icon size={16} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-medium text-slate-800">{item.title}</p>
                                            <p className="mt-0.5 break-words text-xs text-slate-500">{item.description}</p>
                                            <p className="mt-1 text-[11px] text-slate-400">{formatDateTime(item.occurredAt)}</p>
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default TopTasks;
