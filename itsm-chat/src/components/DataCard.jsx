import React from "react";
import { getStatusStyle, getPriorityStyle } from "../utils/statusUtils";

const DataCard = ({
  item,
  type = "ticket", // "ticket" ou "change"
  onOpen,
  showButton = true,
  buttonText = "Abrir",
}) => {
  const config = {
    ticket: {
      numberField: "ticketNumber",
      numberPrefix: "#",
      userField: "user",
      userFallback: "Sistema Zabbix",
      dateField: "createdAt",
    },
    change: {
      numberField: "changeNumber",
      numberPrefix: "CHG-",
      userField: "requester",
      userFallback: "Sistema",
      dateField: "createdAt",
    },
  };

  const currentConfig = config[type];
  const number = item[currentConfig.numberField];
  const user = item[currentConfig.userField] || currentConfig.userFallback;
  const date = new Date(item[currentConfig.dateField]).toLocaleDateString(
    "pt-BR",
  );

  const statusStyle = getStatusStyle(item.status);
  const priorityStyle = getPriorityStyle(item.priority);

  return (
    <div className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow">
      <div className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold text-gray-900">
                {currentConfig.numberPrefix}
                {number} - {item.title}
              </h3>
              <div className="flex space-x-2">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityStyle.className}`}
                >
                  {priorityStyle.label}
                </span>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusStyle.className}`}
                >
                  {statusStyle.label}
                </span>
              </div>
            </div>

            <div className="mb-3 flex items-center text-sm text-gray-500 gap-4">
              <span>📁 {item.category}</span>
              <span>👤 {user}</span>
              <span>📅 {date}</span>
              {type === "change" && item.assetsCount > 0 && (
                <span>🔧 {item.assetsCount} ativo(s)</span>
              )}
            </div>

            <p className="text-sm text-gray-600 line-clamp-2">
              {item.description}
            </p>
          </div>

          {showButton && (
            <button
              onClick={() => onOpen(item)}
              className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
            >
              {buttonText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DataCard;
