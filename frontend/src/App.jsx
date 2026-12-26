import { useState } from "react";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";

function Conteudo() {
  const { token } = useAuth();
  const [tela, setTela] = useState("login"); // "login" | "cadastro"

  if (token) return <DashboardPage />;

  if (tela === "cadastro") {
    return <RegisterPage aoCadastrar={() => setTela("login")} />;
  }

  return <LoginPage aoIrParaCadastro={() => setTela("cadastro")} />;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="min-h-screen bg-slate-50 p-6">
        <h1 className="text-center text-2xl font-bold mb-8">Sistema de Pedidos</h1>
        <Conteudo />
      </div>
    </AuthProvider>
  );
}