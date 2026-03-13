import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import {
    Users,
    Briefcase,
    FileText,
    Building2,
    ShieldCheck,
    CheckSquare,
    Lock,
    LogOut,
    User,
    Menu,
    X,
    LifeBuoy,
    Book
} from 'lucide-react';
import logoIcon from '../assets/iconemcf.png';
import { authApi } from '../services/api';
import TopNotifications from './TopNotifications';
import TopTasks from './TopTasks';

const Layout = () => {
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const userRole = localStorage.getItem('userRole') || 'user';
    const roleLabel = {
        super_admin: 'Super Admin',
        company_admin: 'Admin da Empresa',
        user: 'Funcionário',
    }[userRole] || userRole;

    const isActive = (path) => {
        if (path === '/contacts' && location.pathname === '/') return true;
        if (location.pathname.startsWith(path)) return true;
        return false;
    };

    const navByRole = {
        user: [
            { path: '/contacts', label: 'Contatos', icon: Users },
            { path: '/opportunities', label: 'Oportunidades', icon: Briefcase },
            { path: '/tasks', label: 'Tarefas', icon: CheckSquare },
        ],
        company_admin: [
            { path: '/contacts', label: 'Contatos', icon: Users },
            { path: '/opportunities', label: 'Oportunidades', icon: Briefcase },
            { path: '/tasks', label: 'Tarefas', icon: CheckSquare },
            { path: '/admin/users', label: 'Criar Usuário', icon: ShieldCheck },
            { path: '/reports', label: 'Relatórios', icon: FileText },
            { path: '/support', label: 'Suporte', icon: LifeBuoy },
        ],
        super_admin: [
            { path: '/admin/companies', label: 'Criar Empresa', icon: Building2 },
            { path: '/admin/users', label: 'Criar Usuário', icon: ShieldCheck },
            { path: '/admin/reports', label: 'Relatório Admin', icon: FileText },
        ],
    };

    const navItems = navByRole[userRole] || navByRole.user;
    const currentLabel = navItems.find(i => isActive(i.path))?.label || 'Contatos';

    return (
        <div className="flex h-screen bg-surface-100 font-sans text-slate-600">
            {/* Mobile Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 md:hidden transition-opacity"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-white flex flex-col transition-transform duration-300 ease-out md:static md:translate-x-0 shadow-xl md:shadow-none border-r border-slate-100 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="h-20 flex items-center px-8 border-b border-slate-50">
                    <div className="flex items-center gap-3">
                        <img
                            src={logoIcon}
                            alt="MCF"
                            className="w-12 h-12 rounded-xl shadow-lg shadow-primary-500/30 object-contain"
                        />
                    </div>
                    <button
                        className="md:hidden ml-auto text-slate-400 hover:text-slate-600"
                        onClick={() => setIsSidebarOpen(false)}
                    >
                        <X size={24} />
                    </button>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
                    <div className="px-4 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Menu Principal</div>
                    {navItems.map((item) => {
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                onClick={() => setIsSidebarOpen(false)}
                                className={`group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${active
                                    ? 'bg-primary-50 text-primary-700 font-semibold shadow-sm'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                                }`}
                            >
                                <item.icon
                                    size={20}
                                    className={`transition-colors ${active ? 'text-primary-600' : 'text-slate-400 group-hover:text-slate-600'}`}
                                />
                                {item.label}
                            </Link>
                        );
                    })}
                    {userRole === 'super_admin' && (
                        <div className="mt-4 mx-4 rounded-xl border border-amber-200 bg-amber-50 p-3 flex items-center gap-2 text-amber-700 text-xs font-semibold">
                            <Lock size={14} />
                            Modo Super Admin bloqueado para dados operacionais.
                        </div>
                    )}
                </nav>

                {/* Usuário + Termos de Uso */}
                <div className="p-4 border-t border-slate-50">
                    {/* Termos de Uso */}
                    <Link
                        to="/terms"
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-colors mb-3"
                    >
                        <Book size={20} />
                        Termos de Uso
                    </Link>

                    {/* Botão Sair */}
                    <button
                        onClick={async () => {
                            try { await authApi.logout(); } catch (_) {}
                            localStorage.clear();
                            window.location.href = '/login';
                        }}
                        className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Sair</span>
                    </button>

                    {/* Cartão do Usuário */}
                    <div className="mt-4 px-4 py-3 bg-slate-50 rounded-xl flex items-center gap-3">
                        <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm text-slate-400">
                            <User size={20} />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-900 truncate">Usuário Ativo</p>
                            <p className="text-xs text-slate-500 truncate">{localStorage.getItem('userEmail') || 'usuario@mcf.com'}</p>
                            <p className="text-[11px] text-slate-400 truncate">{roleLabel}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden relative">
                <header className="h-20 bg-white/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 md:px-10 border-b border-surface-200/50">
                    <div className="flex items-center gap-4">
                        <button
                            className="md:hidden p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-lg"
                            onClick={() => setIsSidebarOpen(true)}
                        >
                            <Menu size={24} />
                        </button>
                        <h2 className="text-2xl font-bold text-slate-800 tracking-tight">
                            {currentLabel}
                        </h2>
                    </div>
                    <div className="flex items-center gap-3">
                        <TopTasks />
                        <TopNotifications />
                    </div>
                </header>

                <main className="flex-1 overflow-x-hidden overflow-y-auto p-6 md:p-10 scroll-smooth">
                    <div className="max-w-7xl mx-auto space-y-8">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;