import React, { useState } from "react";
import ApiService from "../services/apiService";

const CATEGORIES = [
  { id: "all", name: "Todos os Serviços" },
  { id: "hardware", name: "Hardware" },
  { id: "software", name: "Software" },
  { id: "access", name: "Acesso e Permissões" },
  { id: "network", name: "Rede e Conectividade" },
  { id: "other", name: "Outros" },
];

const SERVICES = [
  {
    id: 1,
    title: "Problemas com Computador",
    description: "Computador não liga, está lento ou apresenta erros",
    category: "hardware",
    icon: "💻",
    apiCategory: "Hardware",
  },
  {
    id: 2,
    title: "Problemas com Impressora",
    description: "Impressora não imprime, erro ou precisa de configuração",
    category: "hardware",
    icon: "🖨️",
    apiCategory: "Hardware",
  },
  {
    id: 3,
    title: "Instalação de Software",
    description: "Precisa instalar um programa ou aplicativo específico",
    category: "software",
    icon: "📀",
    apiCategory: "Software",
  },
  {
    id: 4,
    title: "Erros em Software",
    description: "Programa não abre, trava ou apresenta mensagens de erro",
    category: "software",
    icon: "🐞",
    apiCategory: "Software",
  },
  {
    id: 5,
    title: "Solicitação de Acesso",
    description: "Acesso a sistemas, pastas ou recursos da rede",
    category: "access",
    icon: "🔑",
    apiCategory: "Acesso e Permissões",
  },
  {
    id: 6,
    title: "Problemas de Login",
    description: "Não consegue acessar sua conta ou redefinir senha",
    category: "access",
    icon: "👤",
    apiCategory: "Acesso e Permissões",
  },
  {
    id: 7,
    title: "Problemas de Internet",
    description: "Internet lenta, instável ou sem conexão",
    category: "network",
    icon: "🌐",
    apiCategory: "Rede/VPN",
  },
  {
    id: 8,
    title: "Configuração de VPN",
    description: "Configurar acesso remoto ou VPN corporativa",
    category: "network",
    icon: "📡",
    apiCategory: "Rede/VPN",
  },
  {
    id: 9,
    title: "Outros Problemas",
    description: "Não encontrou o que precisa? Abra um chamado geral",
    category: "other",
    icon: "❓",
    apiCategory: "Outros",
  },
];

// Modal de criação de chamado
const NewTicketModal = ({ service, onClose, onSuccess }) => {
  const [form, setForm] = useState({
    title: service.title,
    description: "",
    priority: "medium",
    user: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.description.trim()) {
      setError("Descreva o problema para continuar.");
      return;
    }
    if (!form.user.trim()) {
      setError("Informe seu nome.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await ApiService.createTicket({
        title: form.title,
        description: form.description,
        category: service.apiCategory,
        priority: form.priority,
        user: form.user,
      });

      if (result.success) {
        onSuccess(result.ticket);
      }
    } catch (e) {
      setError("Erro ao criar chamado. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{service.icon}</span>
            <div>
              <h2 className="text-lg font-bold text-gray-900">Abrir Chamado</h2>
              <p className="text-sm text-gray-500">{service.apiCategory}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Seu nome
            </label>
            <input
              type="text"
              value={form.user}
              onChange={(e) => setForm({ ...form, user: e.target.value })}
              placeholder="Ex: João Silva"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título do chamado
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descreva o problema <span className="text-red-500">*</span>
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              placeholder="Descreva o problema com o máximo de detalhes possível..."
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Prioridade
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                {
                  value: "low",
                  label: "Baixa",
                  color: "border-green-300 text-green-700 bg-green-50",
                },
                {
                  value: "medium",
                  label: "Média",
                  color: "border-yellow-300 text-yellow-700 bg-yellow-50",
                },
                {
                  value: "high",
                  label: "Alta",
                  color: "border-red-300 text-red-700 bg-red-50",
                },
              ].map((p) => (
                <button
                  key={p.value}
                  onClick={() => setForm({ ...form, priority: p.value })}
                  className={`py-2 rounded-lg border-2 text-sm font-medium transition-all ${
                    form.priority === p.value
                      ? p.color + " border-current"
                      : "border-gray-200 text-gray-500 hover:border-gray-300"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
              {error}
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-6 pt-0">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {loading ? "Abrindo..." : "Abrir Chamado"}
          </button>
        </div>
      </div>
    </div>
  );
};

// Modal de sucesso
const SuccessModal = ({ ticket, onClose }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-8 text-center">
      <div className="text-5xl mb-4">✅</div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Chamado Aberto!</h2>
      <p className="text-gray-500 text-sm mb-4">
        Seu chamado foi registrado com sucesso.
      </p>
      <div className="bg-blue-50 rounded-lg px-4 py-3 mb-6">
        <p className="text-xs text-blue-600 font-medium">Número do chamado</p>
        <p className="text-2xl font-bold text-blue-700">
          {ticket.ticketNumber}
        </p>
      </div>
      <p className="text-xs text-gray-400 mb-6">
        Guarde este número para acompanhar o andamento em{" "}
        <strong>Meus Chamados</strong>.
      </p>
      <button
        onClick={onClose}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      >
        Fechar
      </button>
    </div>
  </div>
);

const Catalog = () => {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openService, setOpenService] = useState(null);
  const [createdTicket, setCreatedTicket] = useState(null);

  const filtered =
    selectedCategory === "all"
      ? SERVICES
      : SERVICES.filter((s) => s.category === selectedCategory);

  const handleSuccess = (ticket) => {
    setOpenService(null);
    setCreatedTicket(ticket);
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Catálogo de Serviços
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Selecione o tipo de problema para abrir um chamado
        </p>
      </div>

      {/* Filtros */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedCategory === cat.id
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grid de serviços */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((service) => (
          <div
            key={service.id}
            onClick={() => setOpenService(service)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
          >
            <div className="flex items-center mb-4">
              <span className="text-3xl mr-3">{service.icon}</span>
              <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                {service.title}
              </h3>
            </div>
            <p className="text-gray-500 text-sm mb-4">{service.description}</p>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-400 bg-gray-50 px-2 py-1 rounded">
                {service.apiCategory}
              </span>
              <span className="text-blue-600 text-sm font-medium group-hover:underline">
                Abrir chamado →
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Modais */}
      {openService && (
        <NewTicketModal
          service={openService}
          onClose={() => setOpenService(null)}
          onSuccess={handleSuccess}
        />
      )}
      {createdTicket && (
        <SuccessModal
          ticket={createdTicket}
          onClose={() => setCreatedTicket(null)}
        />
      )}
    </div>
  );
};

export default Catalog;
