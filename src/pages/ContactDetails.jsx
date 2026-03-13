import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
    ArrowLeft,
    MessageCircle,
    Mail,
    Phone,
    Calendar,
    Clock,
    FileText
} from 'lucide-react';
import { activitiesApi, contactsApi } from '../services/api';

const ContactDetails = () => {
    const { id } = useParams();
    const [contact, setContact] = useState(null);
    const [activities, setActivities] = useState([]);
    const [error, setError] = useState('');
    const companyId = localStorage.getItem('selectedCompanyId') || undefined;

    const [note, setNote] = useState('');

    const activityIconByType = {
        whatsapp: MessageCircle,
        email: Mail,
        call: Phone,
        meeting: Calendar,
        note: FileText,
    };

    useEffect(() => {
        const loadContact = async () => {
            try {
                const [data, history] = await Promise.all([
                    contactsApi.get(id, companyId),
                    activitiesApi.list({ company_id: companyId, contact_id: id, limit: 100 }),
                ]);
                setContact(data);
                setActivities(history || []);
                setError('');
            } catch (err) {
                setError(err.message || 'Erro ao carregar contato.');
            }
        };

        if (id) loadContact();
    }, [id, companyId]);

    const handleSaveNote = async () => {
        if (!note.trim()) return;
        try {
            await activitiesApi.create(
                {
                    type: 'note',
                    description: note.trim(),
                    contact_id: Number(id),
                },
                companyId,
            );
            setNote('');
            const history = await activitiesApi.list({ company_id: companyId, contact_id: id, limit: 100 });
            setActivities(history || []);
            setError('');
        } catch (err) {
            setError(err.message || 'Erro ao salvar nota.');
        }
    };

    if (error) {
        return <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-600">{error}</div>;
    }

    if (!contact) {
        return <div className="text-slate-500">Carregando contato...</div>;
    }

    const fullName = `${contact.first_name} ${contact.last_name}`;

    return (
        <div className="max-w-5xl mx-auto space-y-8">
            {/* Header / Navigation */}
            <div className="flex items-center justify-between">
                <Link to="/contacts" className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium">
                    <ArrowLeft size={20} />
                    <span>Voltar para contatos</span>
                </Link>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 font-medium shadow-sm transition-all">
                        Editar
                    </button>
                    <button className="px-4 py-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 font-medium shadow-lg shadow-blue-500/30 transition-all">
                        Nova Oportunidade
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Profile Card */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6 flex flex-col items-center text-center">
                        <div className="w-24 h-24 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-3xl font-bold mb-4 shadow-inner">
                            {(contact.first_name || '?').charAt(0)}
                        </div>
                        <h1 className="text-xl font-bold text-slate-900">{fullName}</h1>
                        <p className="text-slate-500">Contato</p>
                        <p className="text-blue-600 font-medium text-sm mt-1">{contact.company}</p>

                        <div className="flex gap-2 mt-6 w-full justify-center">
                            <button className="p-3 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-colors">
                                <MessageCircle size={20} />
                            </button>
                            <button className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
                                <Mail size={20} />
                            </button>
                            <button className="p-3 bg-slate-50 text-slate-600 rounded-xl hover:bg-slate-100 transition-colors">
                                <Phone size={20} />
                            </button>
                        </div>
                    </div>

                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4">Informações</h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 text-slate-600">
                                <Mail size={18} className="text-slate-400" />
                                <span className="text-sm truncate">{contact.email}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600">
                                <Phone size={18} className="text-slate-400" />
                                <span className="text-sm">{contact.phone}</span>
                            </div>
                            <div className="flex items-center gap-3 text-slate-600">
                                <Calendar size={18} className="text-slate-400" />
                                <span className="text-sm">Cliente desde Jan/2025</span>
                            </div>
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-50">
                            <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Status</h4>
                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium border border-slate-200">
                                Lead
                            </span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Activity & Timeline */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Quick Note */}
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <div className="flex items-center gap-2 mb-4">
                            <FileText size={20} className="text-slate-400" />
                            <h3 className="font-bold text-slate-800">Notas Rápidas</h3>
                        </div>
                        <textarea
                            className="w-full h-24 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none placeholder:text-slate-400"
                            placeholder="Adicione uma nota sobre este contato..."
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                        <div className="flex justify-end mt-3">
                            <button
                                onClick={handleSaveNote}
                                className="px-4 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition shadow-sm"
                            >
                                Salvar Nota
                            </button>
                        </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-6">
                        <h3 className="font-bold text-slate-800 mb-6">Linha do Tempo</h3>
                        <div className="space-y-8 relative before:absolute before:left-[19px] before:top-2 before:bottom-0 before:w-0.5 before:bg-slate-100">
                            {activities.length === 0 ? (
                                <p className="text-sm text-slate-500">Sem atividades registradas para este contato.</p>
                            ) : activities.map((item) => {
                                const Icon = activityIconByType[item.type] || FileText;
                                return (
                                    <div key={item.id} className="relative pl-12">
                                        <div className="absolute left-0 top-0 w-10 h-10 rounded-full bg-white border border-slate-100 flex items-center justify-center shadow-sm z-10">
                                            <Icon size={18} className="text-blue-500" />
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                                            <p className="font-medium text-slate-800 text-sm">
                                                {item.type === 'note' ? 'Nota registrada' : `Atividade: ${item.type}`}
                                            </p>
                                            <span className="text-xs text-slate-400 flex items-center gap-1">
                                                <Clock size={12} />
                                                {new Date(item.occurred_at).toLocaleString('pt-BR')}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100/50">
                                            {item.description}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ContactDetails;
