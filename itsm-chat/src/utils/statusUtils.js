export const STATUS_STYLES = {
  open: {
    label: "Aberto",
    className: "bg-red-100 text-red-800 border-red-200",
  },
  pending: {
    label: "Em Andamento",
    className: "bg-yellow-100 text-yellow-800 border-yellow-200",
  },
  resolved: {
    label: "Resolvido",
    className: "bg-green-100 text-green-800 border-green-200",
  },
  closed: {
    label: "Fechado",
    className: "bg-gray-100 text-gray-800 border-gray-200",
  },
};

export const PRIORITY_STYLES = {
  critical: { label: "Crítica", className: "bg-red-100 text-red-800" },
  high: { label: "Alta", className: "bg-orange-100 text-orange-800" },
  medium: { label: "Média", className: "bg-yellow-100 text-yellow-800" },
  low: { label: "Baixa", className: "bg-green-100 text-green-800" },
};

export function getStatusStyle(status) {
  return (
    STATUS_STYLES[status] || {
      label: status,
      className: "bg-gray-100 text-gray-800",
    }
  );
}

export function getPriorityStyle(priority) {
  return (
    PRIORITY_STYLES[priority] || {
      label: priority,
      className: "bg-gray-100 text-gray-800",
    }
  );
}
