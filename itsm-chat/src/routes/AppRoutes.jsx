import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashboardLayout";
import Home from "../pages/Home";
import Catalog from "../pages/Catalog";
import Tickets from "../pages/Tickets";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<DashboardLayout />}>
        <Route index element={<Home />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="tickets" element={<Tickets />} />

        {/* Rota legada — redireciona para /tickets */}
        <Route
          path="incident-list"
          element={<Navigate to="/tickets" replace />}
        />

        {/* Qualquer rota desconhecida volta para o dashboard */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
