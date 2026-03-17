import React, { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { ChatService } from "../services/chatService";

const FormattedText = ({ text }) => {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return (
    <span>
      {parts.map((part, i) =>
        i % 2 === 1 ? <strong key={i}>{part}</strong> : part,
      )}
    </span>
  );
};

const Chat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([ChatService.getWelcomeMessage()]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [history, setHistory] = useState([]);
  const [pendingTicket, setPendingTicket] = useState(null);
  const [unread, setUnread] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (isOpen) setUnread(0);
  }, [isOpen]);

  const addMessage = (role, content, extra = {}) => ({
    id: uuidv4(),
    role,
    content,
    timestamp: new Date().toISOString(),
    ...extra,
  });

  const handleSend = async (textOverride) => {
    const text = (textOverride ?? inputText).trim();
    if (!text || isTyping) return;

    setInputText("");
    setMessages((prev) => [...prev, addMessage("user", text)]);
    setIsTyping(true);

    const result = await ChatService.processMessage(
      text,
      history,
      pendingTicket,
    );

    setMessages((prev) => [
      ...prev,
      addMessage("assistant", result.botMessage, {
        ticketCreated: result.ticketCreated,
        isPendingConfirmation: !!result.pendingTicket,
      }),
    ]);

    if (!isOpen) setUnread((n) => n + 1);
    setHistory(result.newHistory);
    setPendingTicket(result.pendingTicket);
    setIsTyping(false);
  };

  const handleReset = () => {
    setMessages([ChatService.getWelcomeMessage()]);
    setHistory([]);
    setPendingTicket(null);
    setInputText("");
    setUnread(0);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {/* Balão de chamada */}
      {!isOpen && (
        <div
          onClick={() => setIsOpen(true)}
          className="bg-white border border-gray-200 rounded-2xl rounded-br-sm px-4 py-2 shadow-lg cursor-pointer hover:shadow-xl transition-all max-w-[200px]"
        >
          <p className="text-xs font-semibold text-gray-700">
            💬 Precisa de ajuda?
          </p>
          <p className="text-xs text-gray-400 mt-0.5">Fale com o Suporte TI</p>
        </div>
      )}

      {/* Janela do chat */}
      {isOpen && (
        <div className="w-80 md:w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col h-[540px]">
          {/* Header */}
          <div className="bg-blue-600 rounded-t-2xl px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-white font-bold text-sm">
                SD
              </div>
              <div>
                <p className="text-white font-semibold text-sm">Suporte TI</p>
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-400 rounded-full"></span>
                  <p className="text-blue-100 text-xs">Online agora</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleReset}
                className="text-blue-200 hover:text-white text-xs transition-colors"
                title="Nova conversa"
              >
                🔄
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-blue-200 hover:text-white text-lg leading-none transition-colors"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Mensagens */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.role === "assistant" && (
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0 mt-1">
                    SD
                  </div>
                )}
                <div
                  className={`max-w-[80%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    msg.role === "user"
                      ? "bg-blue-600 text-white rounded-tr-sm"
                      : msg.ticketCreated
                        ? "bg-green-50 border border-green-200 text-gray-800 rounded-tl-sm"
                        : msg.isPendingConfirmation
                          ? "bg-yellow-50 border border-yellow-200 text-gray-800 rounded-tl-sm"
                          : "bg-white border border-gray-200 text-gray-800 rounded-tl-sm shadow-sm"
                  }`}
                >
                  {msg.role === "user" ? (
                    msg.content
                  ) : (
                    <FormattedText text={msg.content} />
                  )}

                  {msg.isPendingConfirmation && (
                    <div className="flex gap-2 mt-2">
                      <button
                        onClick={() => handleSend("Sim, pode abrir")}
                        className="flex-1 py-1.5 bg-green-600 text-white text-xs rounded-lg hover:bg-green-700 transition-colors font-medium"
                      >
                        ✅ Confirmar
                      </button>
                      <button
                        onClick={() => handleSend("Não, cancela")}
                        className="flex-1 py-1.5 bg-gray-100 text-gray-700 text-xs rounded-lg hover:bg-gray-200 transition-colors font-medium"
                      >
                        ❌ Cancelar
                      </button>
                    </div>
                  )}

                  {msg.ticketCreated && (
                    <div className="mt-1.5 flex items-center gap-1 text-xs text-green-700 font-medium">
                      🎫 {msg.ticketCreated.ticketNumber}
                    </div>
                  )}

                  <p
                    className={`text-xs mt-1 ${msg.role === "user" ? "text-blue-200" : "text-gray-300"}`}
                  >
                    {new Date(msg.timestamp).toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 flex-shrink-0">
                  SD
                </div>
                <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
                  <div className="flex gap-1 items-center h-4">
                    <span
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "0ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "150ms" }}
                    />
                    <span
                      className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"
                      style={{ animationDelay: "300ms" }}
                    />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {pendingTicket && (
            <div className="px-3 py-2 bg-yellow-50 border-t border-yellow-100 text-xs text-yellow-800 flex items-center gap-1.5">
              <span>⏳</span>
              <span className="truncate">
                Confirmando: <strong>{pendingTicket.title}</strong>
              </span>
            </div>
          )}

          {/* Sugestões rápidas — só no início */}
          {messages.length <= 1 && (
            <div className="px-3 py-2 border-t border-gray-100 flex gap-2 overflow-x-auto">
              {[
                "🔑 Não consigo entrar",
                "🌐 Internet sumiu",
                "💻 Computador travou",
              ].map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s.slice(3).trim())}
                  className="flex-shrink-0 text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full hover:bg-blue-100 transition-colors whitespace-nowrap"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="p-3 border-t border-gray-100 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="Digite sua dúvida ou problema..."
              disabled={isTyping}
              className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 bg-gray-50"
            />
            <button
              onClick={() => handleSend()}
              disabled={isTyping || !inputText.trim()}
              className="w-9 h-9 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center flex-shrink-0"
            >
              <span className="text-sm">➤</span>
            </button>
          </div>
        </div>
      )}

      {/* Botão flutuante principal */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 px-5 py-3 rounded-full shadow-lg transition-all hover:shadow-xl hover:scale-105 active:scale-95 ${
          isOpen ? "bg-gray-700 text-white" : "bg-blue-600 text-white"
        }`}
      >
        <span className="text-lg">{isOpen ? "✕" : "💬"}</span>
        {!isOpen && (
          <span className="text-sm font-semibold">Como posso ajudar?</span>
        )}
        {!isOpen && unread > 0 && (
          <span className="w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
            {unread}
          </span>
        )}
      </button>
    </div>
  );
};

export default Chat;
