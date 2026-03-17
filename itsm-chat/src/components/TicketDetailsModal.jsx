import React, { useState } from "react";
import { getStatusStyle, getPriorityStyle } from "../utils/statusUtils";

const STATUS_ACTIONS = [
  {
    key: "pending",
    label: "🟡 Iniciar Atendimento",
    activeClass: "bg-yellow-600 text-white",
    inactiveClass: "bg-yellow-100 text-yellow-800 hover:bg-yellow-200",
  },
  {
    key: "resolved",
    label: "🟢 Marcar como Resolvido",
    activeClass: "bg-green-600 text-white",
    inactiveClass: "bg-green-100 text-green-800 hover:bg-green-200",
  },
  {
    key: "closed",
    label: "⚫ Fechar Chamado",
    activeClass: "bg-gray-600 text-white",
    inactiveClass: "bg-gray-100 text-gray-800 hover:bg-gray-200",
  },
];

const TicketDetailsModal = ({ ticket, onClose, onUpdateTicket }) => {
  const [isUpdating, setIsUpdating] = useState(false);
  const [status, setStatus] = useState(ticket.status);
  const [notes, setNotes] = useState(ticket.notes || "");

  const statusStyle = getStatusStyle(status);
  const priorityStyle = getPriorityStyle(ticket.priority);

  const handleStatusUpdate = async (newStatus) => {
    setIsUpdating(true);
    try {
      await onUpdateTicket(ticket.id, {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      });
      setStatus(newStatus);
    } catch (error) {
      console.error("Erro ao atualizar status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleAddNotes = async () => {
    if (!notes.trim()) return;
    setIsUpdating(true);
    try {
      await onUpdateTicket(ticket.id, {
        notes,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Erro ao salvar notas:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Cabeçalho */}
        <div className="px-6 py-4 border-b">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">
              {ticket.ticketNumber} — {ticket.title}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>
          <div className="flex items-center gap-4 mt-2">
            <span
              className={`px-3 py-1 rounded-full text-sm font-medium ${statusStyle.className}`}
            >
              {statusStyle.label}
            </span>
            <span className="text-gray-500 text-sm">
              Criado em: {new Date(ticket.createdAt).toLocaleString("pt-BR")}
            </span>
          </div>
        </div>

        {/* Conteúdo */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Informações</h3>
              <div className="space-y-2 text-sm">
                <p>
                  <strong>Categoria:</strong> {ticket.category}
                </p>
                <p className="flex items-center gap-2">
                  <strong>Prioridade:</strong>
                  <span
                    className={`px-2 py-0.5 rounded text-xs ${priorityStyle.className}`}
                  >
                    {priorityStyle.label}
                  </span>
                </p>
                <p>
                  <strong>Solicitante:</strong> {ticket.user}
                </p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Descrição</h3>
              <div className="bg-gray-50 p-3 rounded text-sm">
                <p className="whitespace-pre-wrap">{ticket.description}</p>
              </div>
            </div>
          </div>

          {/* Ações de Status */}
          <div className="border-t pt-6">
            <h3 className="font-semibold text-gray-900 mb-4">
              Gerenciar Chamado
            </h3>
            <div className="flex flex-wrap gap-2 mb-6">
              {STATUS_ACTIONS.map((action) => (
                <button
                  key={action.key}
                  onClick={() => handleStatusUpdate(action.key)}
                  disabled={isUpdating || status === action.key}
                  className={`px-4 py-2 rounded-lg text-sm font-medium disabled:opacity-50 ${
                    status === action.key
                      ? action.activeClass
                      : action.inactiveClass
                  }`}
                >
                  {action.label}
                </button>
              ))}
            </div>

            {/* Anotações */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-2">Anotações</h4>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Adicione observações sobre o atendimento..."
                className="w-full p-3 border border-gray-300 rounded-lg resize-none text-sm"
                rows={4}
              />
              <button
                onClick={handleAddNotes}
                disabled={isUpdating}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 text-sm"
              >
                {isUpdating ? "Salvando..." : "Salvar Anotações"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TicketDetailsModal;
