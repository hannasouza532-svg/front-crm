import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

// Dados de exemplo
const mockData = {
  cards: {
    total: 120,
    negociando: 50,
    novas: 15,
    taxaFechamento: 42, // %
    receitaPotencial: 150000,
    oportunidadesPerdidas: 20,
    cicloMedio: 18 // dias
  },
  funil: [
    { etapa: 'Novo', valor: 30 },
    { etapa: 'Em negociação', valor: 50 },
    { etapa: 'Proposta', valor: 25 },
    { etapa: 'Fechado', valor: 15 }
  ],
  vendedores: [
    { name: 'Ana', oportunidades: 20, taxaFechamento: 50, receita: 40000 },
    { name: 'Bruno', oportunidades: 15, taxaFechamento: 40, receita: 25000 },
    { name: 'Carla', oportunidades: 10, taxaFechamento: 60, receita: 30000 }
  ]
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

const Opportunities = () => {
  const [data, setData] = useState(mockData);

  // Aqui você pode futuramente carregar dados da API
  useEffect(() => {
    // fetch('/api/opportunities')...
  }, []);

  return (
    <div className="p-6 max-w-7xl mx-auto font-sans text-gray-800">
      
      {/* Cards resumo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-6">
        <Card title="Total Oportunidades" value={data.cards.total} color="bg-blue-100" />
        <Card title="Negociando" value={data.cards.negociando} color="bg-yellow-100" />
        <Card title="Novas" value={data.cards.novas} color="bg-green-100" />
        <Card title="Taxa de Fechamento" value={`${data.cards.taxaFechamento}%`} color="bg-purple-100" />
        <Card title="Receita Potencial" value={`R$ ${data.cards.receitaPotencial.toLocaleString()}`} color="bg-indigo-100" />
        <Card title="Oportunidades Perdidas" value={data.cards.oportunidadesPerdidas} color="bg-red-100" />
        <Card title="Ciclo Médio de Venda" value={`${data.cards.cicloMedio} dias`} color="bg-gray-100" />
      </div>

      {/* Gráfico Funil */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
        <h2 className="text-xl font-bold mb-4">Funil de Vendas</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.funil} layout="vertical" margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <XAxis type="number" />
            <YAxis dataKey="etapa" type="category" />
            <Tooltip />
            <Bar dataKey="valor" fill="#0088FE" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Performance por vendedor */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
        <h2 className="text-xl font-bold mb-4">Performance por Vendedor</h2>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={data.vendedores} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="oportunidades" fill="#00C49F" name="Oportunidades" />
            <Bar dataKey="receita" fill="#FFBB28" name="Receita (R$)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Distribuição por etapa (Pizza) */}
      <div className="bg-white p-4 rounded-xl shadow-sm mb-6">
        <h2 className="text-xl font-bold mb-4">Distribuição por Etapa</h2>
        <ResponsiveContainer width="100%" height={250}>
          <PieChart>
            <Pie
              data={data.funil}
              dataKey="valor"
              nameKey="etapa"
              outerRadius={100}
              fill="#8884d8"
              label
            >
              {data.funil.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Card componente
const Card = ({ title, value, color }) => (
  <div className={`p-4 rounded-xl shadow-sm flex flex-col justify-between ${color}`}>
    <p className="text-gray-700 text-sm">{title}</p>
    <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
  </div>
);

export default Opportunities;