import React, { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import TicketCard from "../components/TicketCard";
import TicketDetailsModal from "../components/TicketDetailsModal";
import ApiService from "../services/apiService";

const STATUS_FILTERS = [
  { key: "all", label: "Todos" },
  { key: "open", label: "Abertos" },
  { key: "pending", label: "Em Andamento" },
  { key: "resolved", label: "Resolvidos" },
  { key: "closed", label: "Fechados" },
];

const PRIORITY_FILTERS = [
  { key: "all", label: "Todas" },
  { key: "critical", label: "Crítica" },
  { key: "high", label: "Alta" },
  { key: "medium", label: "Média" },
  { key: "low", label: "Baixa" },
];

const Tickets = () => {
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [search, setSearch] = useState(urlSearch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Atualiza busca quando URL mudar (vindo do Header)
  useEffect(() => {
    if (urlSearch) setSearch(urlSearch);
  }, [urlSearch]);

  const loadData = useCallback(async () => {
    try {
      const response = await ApiService.getTickets();
      if (response.success) setTickets(response.tickets);
    } catch (error) {
      console.error("Erro ao carregar tickets:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const eventSource = new EventSource("http://localhost:3001/api/events");
    eventSource.onmessage = (e) => {
      const data = JSON.parse(e.data);
      if (data.type === "NEW_TICKET")
        setTickets((prev) => [data.ticket, ...prev]);
    };
    return () => eventSource.close();
  }, [loadData]);

  const handleUpdateTicket = async (id, updates) => {
    const response = await ApiService.updateTicket(id, updates);
    if (response.success) {
      setTickets((prev) =>
        prev.map((t) => (t.id === id ? response.ticket : t)),
      );
      setSelectedTicket(response.ticket);
    }
  };

  const filtered = tickets.filter((t) => {
    const matchSearch =
      search === "" ||
      t.title?.toLowerCase().includes(search.toLowerCase()) ||
      t.ticketNumber?.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase()) ||
      t.user?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || t.status === statusFilter;
    const matchPriority =
      priorityFilter === "all" || t.priority === priorityFilter;
    return matchSearch && matchStatus && matchPriority;
  });

  const counts = tickets.reduce((acc, t) => {
    acc[t.status] = (acc[t.status] || 0) + 1;
    return acc;
  }, {});

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
  };
  const hasFilters =
    search || statusFilter !== "all" || priorityFilter !== "all";

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meus Chamados</h1>
          <p className="text-sm text-gray-500 mt-1">
            {filtered.length} de {tickets.length} chamado
            {tickets.length !== 1 ? "s" : ""}
          </p>
        </div>
        <button
          onClick={loadData}
          className="text-sm bg-gray-100 px-3 py-2 rounded-lg hover:bg-gray-200 transition-colors"
        >
          🔄 Atualizar
        </button>
      </div>

      {/* Contadores clicáveis */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          {
            key: "open",
            label: "Abertos",
            color: "bg-red-50 text-red-700 border-red-100",
          },
          {
            key: "pending",
            label: "Em Andamento",
            color: "bg-yellow-50 text-yellow-700 border-yellow-100",
          },
          {
            key: "resolved",
            label: "Resolvidos",
            color: "bg-green-50 text-green-700 border-green-100",
          },
          {
            key: "closed",
            label: "Fechados",
            color: "bg-gray-50 text-gray-600 border-gray-100",
          },
        ].map((s) => (
          <button
            key={s.key}
            onClick={() =>
              setStatusFilter(statusFilter === s.key ? "all" : s.key)
            }
            className={`rounded-lg border px-4 py-3 text-left transition-all hover:shadow-sm ${s.color} ${statusFilter === s.key ? "ring-2 ring-offset-1 ring-blue-400" : ""}`}
          >
            <p className="text-2xl font-bold">{counts[s.key] || 0}</p>
            <p className="text-xs font-medium">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="🔍  Buscar por título, número, descrição ou usuário..."
          className="w-full border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-gray-500">Status:</span>
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setStatusFilter(f.key)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${statusFilter === f.key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >
                {f.label}
                {f.key !== "all" && counts[f.key] ? ` (${counts[f.key]})` : ""}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-medium text-gray-500">
              Prioridade:
            </span>
            {PRIORITY_FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setPriorityFilter(f.key)}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${priorityFilter === f.key ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
              >
                {f.label}
              </button>
            ))}
          </div>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-red-500 hover:text-red-700 ml-auto"
            >
              ✕ Limpar filtros
            </button>
          )}
        </div>
      </div>

      {/* Lista */}
      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600" />
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid gap-4">
          {filtered.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onOpenTicket={setSelectedTicket}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-white rounded-xl border-2 border-dashed border-gray-200">
          <p className="text-gray-400 text-3xl mb-3">🔍</p>
          <p className="text-gray-500 font-medium">
            Nenhum chamado encontrado.
          </p>
          <p className="text-gray-400 text-sm mt-1">
            {search
              ? `Nenhum resultado para "${search}"`
              : "Tente outros filtros."}
          </p>
          {hasFilters && (
            <button
              onClick={clearFilters}
              className="mt-4 text-sm text-blue-600 hover:underline"
            >
              Limpar filtros
            </button>
          )}
        </div>
      )}

      {selectedTicket && (
        <TicketDetailsModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
          onUpdateTicket={handleUpdateTicket}
        />
      )}
    </div>
  );
};

export default Tickets;
