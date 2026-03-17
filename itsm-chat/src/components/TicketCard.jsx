import React from "react";
import { getStatusStyle, getPriorityStyle } from "../utils/statusUtils";

const TicketCard = ({ ticket, onOpenTicket }) => {
  const statusStyle = getStatusStyle(ticket.status);
  const priorityStyle = getPriorityStyle(ticket.priority);

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow group">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Identificação e Título */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
              {ticket.ticketNumber}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full border ${statusStyle.className}`}
            >
              {statusStyle.label}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full ${priorityStyle.className}`}
            >
              {priorityStyle.label}
            </span>
          </div>

          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
            {ticket.title}
          </h3>

          <p className="text-sm text-gray-600 mt-1 line-clamp-2">
            {ticket.description}
          </p>
        </div>

        {/* Metadados e Ação */}
        <div className="flex flex-col md:items-end justify-between gap-4 min-w-[150px]">
          <div className="text-right">
            <p className="text-xs text-gray-500">
              <span className="font-medium">Solicitante:</span>{" "}
              {ticket.user || "Sistema"}
            </p>
            <p className="text-xs text-gray-400">
              {new Date(ticket.createdAt).toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>

          {onOpenTicket && (
            <button
              onClick={() => onOpenTicket(ticket)}
              className="w-full md:w-auto px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
            >
              Ver Detalhes
            </button>
          )}
        </div>
      </div>

      {/* Rodapé: Categoria */}
      <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2">
        <span className="text-[10px] uppercase font-bold text-gray-400 tracking-widest">
          Categoria:
        </span>
        <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
          {ticket.category}
        </span>
      </div>
    </div>
  );
};

export default TicketCard;
