import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, TrendingUp, DollarSign, CheckSquare } from 'lucide-react';

const data = [
    { name: 'Jan', value: 400 },
    { name: 'Feb', value: 300 },
    { name: 'Mar', value: 600 },
    { name: 'Apr', value: 800 },
    { name: 'May', value: 500 },
    { name: 'Jun', value: 700 },
    { name: 'Jul', value: 900 },
];

const pieData = [
    { name: 'São Paulo', value: 45, color: '#2563eb' },
    { name: 'Rio', value: 25, color: '#3b82f6' },
    { name: 'Outros', value: 30, color: '#93c5fd' },
];

const Dashboard = () => {
    return (
        <div className="space-y-8">
            <div className="flex items-end justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-slate-500 mt-1">Visão geral do sistema e indicadores</p>
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <KpiCard
                    title="Total de contatos"
                    value="1,234"
                    icon={Users}
                    trend="+12% este mês"
                    color="text-primary-600"
                    bg="bg-primary-50"
                />
                <KpiCard
                    title="Oportunidades Abertas"
                    value="42"
                    icon={TrendingUp}
                    trend="+5 novas"
                    color="text-emerald-600"
                    bg="bg-emerald-50"
                />
                <KpiCard
                    title="Vendas no Mês"
                    value="R$ 12.5k"
                    icon={DollarSign}
                    trend="R$ 2k pendentes"
                    color="text-violet-600"
                    bg="bg-violet-50"
                />
                <KpiCard
                    title="Tarefas Pendentes"
                    value="8"
                    icon={CheckSquare}
                    trend="2 atrasadas"
                    color="text-rose-600"
                    bg="bg-rose-50"
                />
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Line Chart */}
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-soft border border-slate-100/50">
                    <div className="flex items-center gap-6 mb-8">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800">Crescimento de Usuários</h3>
                            <p className="text-sm text-slate-400">Atividade nos últimos 7 meses</p>
                        </div>
                    </div>
                    <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={data}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                    dy={10}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#64748b', fontSize: 12 }}
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                                />
                                <Line
                                    type="monotone"
                                    dataKey="value"
                                    stroke="#2563eb"
                                    strokeWidth={3}
                                    dot={{ r: 4, fill: '#2563eb', strokeWidth: 0 }}
                                    activeDot={{ r: 6, strokeWidth: 0 }}
                                />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Sidebar Charts */}
                <div className="lg:col-span-1 space-y-6">
                    {/* Traffic by Location */}
                    <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100/50 flex flex-col h-full">
                        <h3 className="text-lg font-bold text-slate-800 mb-6">Tráfego por Região</h3>
                        <div className="flex-1 flex flex-col items-center justify-center">
                            <div className="relative w-48 h-48">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={pieData}
                                            innerRadius={60}
                                            outerRadius={80}
                                            paddingAngle={5}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {pieData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                    </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <span className="text-2xl font-bold text-slate-800">100%</span>
                                </div>
                            </div>
                            <div className="mt-8 w-full space-y-3">
                                {pieData.map((item) => (
                                    <div key={item.name} className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></span>
                                            <span className="text-sm font-medium text-slate-600">{item.name}</span>
                                        </div>
                                        <span className="text-sm font-bold text-slate-800">{item.value}%</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const KpiCard = ({ title, value, icon: Icon, trend, color, bg }) => (
    <div className="bg-white p-6 rounded-2xl shadow-soft border border-slate-100 hover:shadow-card transition-shadow duration-300 group">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-xl ${bg} ${color} transition-transform group-hover:scale-110`}>
                <Icon size={24} />
            </div>
            {trend && <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">{trend}</span>}
        </div>
        <div>
            <h3 className="text-slate-500 text-sm font-medium mb-1">{title}</h3>
            <p className="text-2xl font-bold text-slate-800 tracking-tight">{value}</p>
        </div>
    </div>
);

export default Dashboard;
