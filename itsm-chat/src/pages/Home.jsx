import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import ApiService from "../services/apiService";

const StatCard = ({ icon, label, value, color }) => (
  <div className="bg-white overflow-hidden shadow rounded-lg">
    <div className="px-4 py-5 sm:p-6">
      <div className="flex items-center">
        <div className={`flex-shrink-0 ${color} rounded-md p-3`}>
          <span className="text-white text-xl">{icon}</span>
        </div>
        <div className="ml-5 w-0 flex-1">
          <dt className="text-sm font-medium text-gray-500 truncate">
            {label}
          </dt>
          <dd className="text-2xl font-semibold text-gray-900">{value}</dd>
        </div>
      </div>
    </div>
  </div>
);

const Home = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiService.getTickets()
      .then((res) => {
        if (res.success) setTickets(res.tickets);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  // Estatísticas calculadas a partir dos dados reais
  const stats = {
    open: tickets.filter((t) => t.status === "open").length,
    pending: tickets.filter((t) => t.status === "pending").length,
    resolved: tickets.filter((t) => t.status === "resolved").length,
    closed: tickets.filter((t) => t.status === "closed").length,
  };

  // Contagem por categoria
  const categoryCounts = tickets.reduce((acc, t) => {
    acc[t.category] = (acc[t.category] || 0) + 1;
    return acc;
  }, {});

  const topCategories = Object.entries(categoryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxCount = topCategories[0]?.[1] || 1;

  const categoryColors = [
    "bg-blue-500",
    "bg-purple-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-red-500",
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-sm text-gray-500">
          Visão geral dos chamados em tempo real
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          icon="📥"
          label="Chamados Abertos"
          value={loading ? "—" : stats.open}
          color="bg-blue-500"
        />
        <StatCard
          icon="⏳"
          label="Em Andamento"
          value={loading ? "—" : stats.pending}
          color="bg-yellow-500"
        />
        <StatCard
          icon="✅"
          label="Resolvidos"
          value={loading ? "—" : stats.resolved}
          color="bg-green-500"
        />
        <StatCard
          icon="🔒"
          label="Fechados"
          value={loading ? "—" : stats.closed}
          color="bg-gray-500"
        />
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Chamados por Categoria
          </h3>
          {loading ? (
            <p className="text-gray-400 text-sm">Carregando...</p>
          ) : topCategories.length > 0 ? (
            topCategories.map(([name, count], i) => (
              <div key={name} className="mb-3">
                <div className="flex justify-between mb-1">
                  <span className="text-sm text-gray-700 truncate max-w-[200px]">
                    {name}
                  </span>
                  <span className="text-sm font-medium text-gray-700">
                    {count}
                  </span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`${categoryColors[i % categoryColors.length]} h-2 rounded-full transition-all`}
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-400 text-sm">Nenhum chamado registrado.</p>
          )}
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Resumo Geral
          </h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-600">Total de chamados</span>
              <span className="text-sm font-semibold text-gray-900">
                {tickets.length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-600">Taxa de resolução</span>
              <span className="text-sm font-semibold text-green-600">
                {tickets.length > 0
                  ? `${Math.round(((stats.resolved + stats.closed) / tickets.length) * 100)}%`
                  : "—"}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-50">
              <span className="text-sm text-gray-600">Chamados críticos</span>
              <span className="text-sm font-semibold text-red-600">
                {tickets.filter((t) => t.priority === "critical").length}
              </span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-sm text-gray-600">
                Monitoramento (Zabbix)
              </span>
              <span className="text-sm font-semibold text-blue-600">
                {tickets.filter((t) => t.category === "Monitoring").length}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Ações rápidas */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Ações Rápidas
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link
            to="/catalog"
            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            📁 Abrir Novo Chamado
          </Link>
          <Link
            to="/tickets"
            className="inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            🎫 Ver Meus Chamados
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Home;
