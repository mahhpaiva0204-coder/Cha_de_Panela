"use client";

import { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { AdminGift, CATEGORY_ORDER } from "@/lib/types";

type Status = "checking" | "loggedOut" | "loggedIn";

export default function AdminPage() {
  const [status, setStatus] = useState<Status>("checking");
  const [gifts, setGifts] = useState<AdminGift[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminGift | null>(null);
  const [adding, setAdding] = useState(false);

  async function loadGifts() {
    const res = await fetch("/api/admin/gifts", { cache: "no-store" });
    if (res.status === 401) {
      setStatus("loggedOut");
      return;
    }
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || "Erro ao carregar presentes");
      return;
    }
    setGifts(data.gifts);
    setStatus("loggedIn");
  }

  useEffect(() => {
    loadGifts();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este presente definitivamente?")) return;
    const res = await fetch(`/api/admin/gifts/${id}`, { method: "DELETE" });
    if (res.ok) loadGifts();
  }

  async function handleDeselect(id: string) {
    if (!confirm("Liberar este item para ser escolhido novamente?")) return;
    const res = await fetch(`/api/admin/gifts/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ deselect: true }),
    });
    if (res.ok) loadGifts();
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setStatus("loggedOut");
  }

  function handleExportExcel() {
    const rows = gifts.map((g) => ({
      Categoria: g.category,
      Nome: g.name,
      Link: g.link,
      Selecionado: g.selected ? "Sim" : "Não",
      "Selecionado por": g.selected_by || "",
      "Data da seleção": g.selected_at
        ? new Date(g.selected_at).toLocaleString("pt-BR")
        : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    worksheet["!cols"] = [
      { wch: 26 }, // Categoria
      { wch: 32 }, // Nome
      { wch: 40 }, // Link
      { wch: 12 }, // Selecionado
      { wch: 20 }, // Selecionado por
      { wch: 20 }, // Data da seleção
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Presentes");

    const today = new Date().toISOString().slice(0, 10);
    XLSX.writeFile(workbook, `cha-de-panela-presentes-${today}.xlsx`);
  }

  if (status === "checking") {
    return <p className="text-center py-16 text-clay">Verificando acesso…</p>;
  }

  if (status === "loggedOut") {
    return <LoginForm onSuccess={loadGifts} />;
  }

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-6 py-12">
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <h1 className="font-display text-3xl text-ink">Painel administrativo</h1>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={handleExportExcel}
            className="border border-gold-200 rounded-full px-5 py-2 text-sm text-ink hover:bg-porcelain"
          >
            Exportar Excel
          </button>
          <button
            onClick={() => setAdding(true)}
            className="bg-gold-500 hover:bg-gold-600 text-white rounded-full px-5 py-2 text-sm font-medium"
          >
            + Adicionar presente
          </button>
          <button
            onClick={handleLogout}
            className="border border-gold-200 rounded-full px-5 py-2 text-sm text-ink hover:bg-porcelain"
          >
            Sair
          </button>
        </div>
      </div>

      {errorMsg && <p className="text-red-600 mb-4">{errorMsg}</p>}

      <div className="card-surface rounded-2xl overflow-x-auto shadow-soft">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-clay border-b border-gold-100">
              <th className="p-3">Categoria</th>
              <th className="p-3">Nome</th>
              <th className="p-3">Link</th>
              <th className="p-3">Selecionado</th>
              <th className="p-3">Por quem</th>
              <th className="p-3">Quando</th>
              <th className="p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {gifts.map((g) => (
              <tr key={g.id} className="border-b border-gold-50 align-top">
                <td className="p-3 whitespace-nowrap">{g.category}</td>
                <td className="p-3 font-medium">{g.name}</td>
                <td className="p-3 max-w-[220px] truncate">
                  <a
                    href={g.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-600 hover:underline"
                  >
                    {g.link}
                  </a>
                </td>
                <td className="p-3">
                  {g.selected ? (
                    <span className="text-gold-700 font-medium">Sim</span>
                  ) : (
                    <span className="text-clay">Não</span>
                  )}
                </td>
                <td className="p-3">{g.selected_by || "—"}</td>
                <td className="p-3 whitespace-nowrap">
                  {g.selected_at
                    ? new Date(g.selected_at).toLocaleString("pt-BR")
                    : "—"}
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setEditing(g)}
                      className="text-xs border border-gold-200 rounded-full px-3 py-1 hover:bg-porcelain"
                    >
                      Editar
                    </button>
                    {g.selected && (
                      <button
                        onClick={() => handleDeselect(g.id)}
                        className="text-xs border border-gold-200 rounded-full px-3 py-1 hover:bg-porcelain"
                      >
                        Desselecionar
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(g.id)}
                      className="text-xs border border-red-200 text-red-600 rounded-full px-3 py-1 hover:bg-red-50"
                    >
                      Excluir
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {(editing || adding) && (
        <GiftFormModal
          gift={editing}
          onClose={() => {
            setEditing(null);
            setAdding(false);
          }}
          onSaved={() => {
            setEditing(null);
            setAdding(false);
            loadGifts();
          }}
        />
      )}
    </main>
  );
}

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Senha incorreta");
      onSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="card-surface rounded-2xl p-8 max-w-sm w-full shadow-soft">
        <h1 className="font-display text-2xl text-ink mb-1">Área administrativa</h1>
        <p className="text-sm text-clay mb-5">Digite a senha para continuar.</p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder="Senha"
          autoFocus
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-2 bg-white outline-none focus:border-gold-400"
        />
        {error && <p className="text-sm text-red-600 mb-2">{error}</p>}
        <button
          onClick={submit}
          disabled={loading}
          className="w-full bg-gold-500 hover:bg-gold-600 text-white rounded-full py-2 mt-2 disabled:opacity-60"
        >
          {loading ? "Entrando…" : "Entrar"}
        </button>
      </div>
    </main>
  );
}

function GiftFormModal({
  gift,
  onClose,
  onSaved,
}: {
  gift: AdminGift | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [category, setCategory] = useState(gift?.category || CATEGORY_ORDER[0]);
  const [name, setName] = useState(gift?.name || "");
  const [link, setLink] = useState(gift?.link || "");
  const [imageUrl, setImageUrl] = useState(gift?.image_url || "");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function save() {
    if (!name.trim() || !link.trim()) {
      setError("Nome e link são obrigatórios.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload = { category, name, link, image_url: imageUrl || null };
      const res = gift
        ? await fetch(`/api/admin/gifts/${gift.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          })
        : await fetch("/api/admin/gifts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar");
      onSaved();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-cream rounded-2xl max-w-md w-full p-6 shadow-soft border border-gold-200"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl text-ink mb-4">
          {gift ? "Editar presente" : "Adicionar presente"}
        </h3>

        <label className="text-sm font-medium block mb-1">Categoria</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-3 bg-white outline-none focus:border-gold-400"
        >
          {CATEGORY_ORDER.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <label className="text-sm font-medium block mb-1">Nome</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-3 bg-white outline-none focus:border-gold-400"
        />

        <label className="text-sm font-medium block mb-1">Link</label>
        <input
          value={link}
          onChange={(e) => setLink(e.target.value)}
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-3 bg-white outline-none focus:border-gold-400"
        />

        <label className="text-sm font-medium block mb-1">
          Imagem (URL, opcional)
        </label>
        <input
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-3 bg-white outline-none focus:border-gold-400"
        />

        {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-full border border-gold-200 text-ink hover:bg-porcelain"
          >
            Cancelar
          </button>
          <button
            onClick={save}
            disabled={loading}
            className="flex-1 py-2 rounded-full bg-gold-500 text-white hover:bg-gold-600 disabled:opacity-60"
          >
            {loading ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </div>
    </div>
  );
}
