const TicketPreview = ({ ticketData, onEdit }) => {
  return (
    <div className="h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-4">Resumo do Chamado</h3>

      <div className="flex-1 overflow-y-auto bg-blue-50 p-4 rounded-lg">
        <div className="mb-4">
          <h4 className="font-medium text-gray-700">Categoria:</h4>
          <p>{ticketData.category}</p>
        </div>

        <div className="mb-4">
          <h4 className="font-medium text-gray-700">Título:</h4>
          <p>{ticketData.title}</p>
        </div>

        <div className="mb-4">
          <h4 className="font-medium text-gray-700">Descrição:</h4>
          <p className="whitespace-pre-line">{ticketData.description}</p>
        </div>

        <div className="mb-4">
          <h4 className="font-medium text-gray-700">Prioridade:</h4>
          <p>
            {ticketData.priority === "high"
              ? "Alta"
              : ticketData.priority === "medium"
              ? "Média"
              : "Baixa"}
          </p>
        </div>

        {Object.keys(ticketData.additionalInfo).length > 0 && (
          <div className="mb-4">
            <h4 className="font-medium text-gray-700">
              Informações Adicionais:
            </h4>
            {Object.entries(ticketData.additionalInfo).map(([key, value]) => (
              <div key={key} className="ml-2">
                <span className="font-medium">{key}</span>: {value}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 text-sm text-gray-600">
        <p>
          Após a criação, você receberá um número de ticket para acompanhamento.
        </p>
      </div>
    </div>
  );
};

export default TicketPreview;
