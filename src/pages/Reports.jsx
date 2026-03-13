import React, { useEffect, useState } from 'react';
import { reportsApi } from '../services/api';

const Reports = () => {
    const [summary, setSummary] = useState(null);
    const [error, setError] = useState('');
    const companyId = localStorage.getItem('selectedCompanyId') || undefined;

    useEffect(() => {
        const loadSummary = async () => {
            try {
                const data = await reportsApi.summary(companyId);
                setSummary(data);
                setError('');
            } catch (err) {
                setError(err.message || 'Erro ao carregar relatório.');
            }
        };

        loadSummary();
    }, [companyId]);

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-gray-800">Relatórios</h1>
            <div className="bg-white p-6 rounded-lg shadow-md">
                {error && <p className="text-sm text-rose-600">{error}</p>}
                {!error && !summary && <p className="text-gray-500">Carregando resumo...</p>}
                {summary && (
                    <div className="space-y-2 text-slate-700">
                        <p><strong>Contatos:</strong> {summary.contacts}</p>
                        <p><strong>Oportunidades:</strong> {summary.opportunities}</p>
                        <p><strong>Pipeline:</strong> R$ {Number(summary.pipeline_value || 0).toLocaleString('pt-BR')}</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Reports;
