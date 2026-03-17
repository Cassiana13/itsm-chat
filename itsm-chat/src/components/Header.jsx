import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Header = ({ setSidebarOpen }) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const location = useLocation();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Navega para /tickets com o termo na URL
    navigate(`/tickets?search=${encodeURIComponent(query.trim())}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleSearch(e);
    if (e.key === "Escape") setQuery("");
  };

  return (
    <div className="relative bg-white shadow-sm z-10">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
        {/* Botão menu mobile */}
        <button
          className="px-4 border-r border-gray-200 text-gray-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 lg:hidden"
          onClick={() => setSidebarOpen(true)}
        >
          <span className="sr-only">Abrir sidebar</span>
          <span className="text-xl">☰</span>
        </button>

        <div className="flex-1 flex justify-between">
          {/* Busca global */}
          <form onSubmit={handleSearch} className="flex-1 flex max-w-lg">
            <div className="w-full flex md:ml-0">
              <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <span className="text-gray-400 text-sm">🔍</span>
                </div>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleKeyDown}
                  className="block w-full pl-9 pr-10 py-2 border border-transparent rounded-lg bg-gray-100 text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm transition-all"
                  placeholder="Buscar chamados..."
                  type="search"
                />
                {/* Atalho visual */}
                {!query && (
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-xs text-gray-300 bg-gray-200 px-1.5 py-0.5 rounded">
                      Enter
                    </span>
                  </div>
                )}
                {/* Botão limpar */}
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </form>

          {/* Ações do header */}
          <div className="ml-4 flex items-center gap-2">
            {/* Indicador de página atual */}
            <span className="hidden md:block text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
              {location.pathname === "/" && "Dashboard"}
              {location.pathname === "/catalog" && "Catálogo"}
              {location.pathname === "/tickets" && "Chamados"}
            </span>

            <button className="p-2 rounded-full text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors">
              <span className="text-lg">🔔</span>
            </button>

            <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-semibold cursor-pointer hover:bg-blue-700 transition-colors">
              US
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Header;
