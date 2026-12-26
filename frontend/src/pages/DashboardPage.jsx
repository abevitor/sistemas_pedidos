import { useEffect, useState, useCallback } from "react";
import { listarProdutos } from "../api/products";
import { listarPedidos, criarPedido } from "../api/orders";
import { useOrderStream } from "../hooks/useOrderStream";
import { useAuth } from "../context/AuthContext";

const CORES_STATUS = {
  PENDENTE: "text-amber-600",
  CONFIRMADO: "text-green-700",
  CANCELADO: "text-red-700",
};

export default function DashboardPage() {
  const { token, usuario, sair } = useAuth();
  const [produtos, setProdutos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [produtoId, setProdutoId] = useState("");
  const [quantidade, setQuantidade] = useState(1);
  const [erro, setErro] = useState("");

  useEffect(() => {
    listarProdutos().then((lista) => {
      setProdutos(lista);
      if (lista.length > 0) setProdutoId(String(lista[0].id));
    });
    listarPedidos(token).then(setPedidos);
  }, [token]);

  const aoReceberAtualizacao = useCallback((pedidoAtualizado) => {
    setPedidos((atual) => {
      const existe = atual.some((p) => p.id === pedidoAtualizado.id);
      if (existe) {
        return atual.map((p) => (p.id === pedidoAtualizado.id ? pedidoAtualizado : p));
      }
      return [pedidoAtualizado, ...atual];
    });
  }, []);

  useOrderStream(aoReceberAtualizacao);

  async function comprar(e) {
    e.preventDefault();
    setErro("");
    try {
      await criarPedido(token, Number(produtoId), Number(quantidade));
      const listaAtualizada = await listarPedidos(token);
      setPedidos(listaAtualizada);
    } catch (e) {
      setErro("Erro ao criar pedido: " + e.message);
    }
  }

  function nomeDoProduto(produtoId) {
    return produtos.find((p) => p.id === produtoId)?.nome ?? `Produto ${produtoId}`;
  }

  return (
    <div className="max-w-3xl mx-auto mt-6 space-y-6">
      <div className="flex justify-between items-center">
        <p>
          Logado como <b>{usuario?.nome}</b>
        </p>
        <button onClick={sair} className="text-sm underline text-slate-600">
          Sair
        </button>
      </div>

      <section className="border rounded-lg p-4 space-y-3">
        <h2 className="text-lg font-semibold">Produtos</h2>
        <table className="w-full text-sm">
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="py-1">{p.nome}</td>
                <td>R$ {p.preco.toFixed(2)}</td>
                <td>{p.quantidadeDisponivel} em estoque</td>
              </tr>
            ))}
          </tbody>
        </table>

        <form onSubmit={comprar} className="flex gap-2 items-center pt-2">
          <select
            value={produtoId}
            onChange={(e) => setProdutoId(e.target.value)}
            className="border rounded px-2 py-1"
          >
            {produtos.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nome} - R$ {p.preco.toFixed(2)}
              </option>
            ))}
          </select>
          <input
            type="number"
            min="1"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            className="border rounded px-2 py-1 w-20"
          />
          <button className="bg-slate-800 text-white rounded px-4 py-1 hover:bg-slate-700">
            Comprar
          </button>
        </form>
        {erro && <p className="text-red-600 text-sm">{erro}</p>}
      </section>

      <section className="border rounded-lg p-4">
        <h2 className="text-lg font-semibold">Meus pedidos</h2>
        <p className="text-xs text-slate-500 mb-2">
          O status atualiza sozinho (tempo real via SSE)
        </p>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-1">ID</th>
              <th>Produto</th>
              <th>Qtd</th>
              <th>Valor</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {pedidos.map((p) => (
              <tr key={p.id} className="border-b">
                <td className="py-1">{p.id}</td>
                <td>{nomeDoProduto(p.produtoId)}</td>
                <td>{p.quantidade}</td>
                <td>R$ {Number(p.valorTotal).toFixed(2)}</td>
                <td className={`font-medium ${CORES_STATUS[p.status]}`}>{p.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}