"use client";

import { useEffect, useMemo, useState } from "react";
import { CATEGORY_ICONS, CATEGORY_ORDER, PublicGift } from "@/lib/types";

export default function PublicGiftGrid() {
  const [gifts, setGifts] = useState<PublicGift[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [modalGift, setModalGift] = useState<PublicGift | null>(null);

  // Busca a lista mais recente e devolve o array, além de atualizar o estado.
  // Assim, quem chama pode conferir na hora se um item específico ainda está livre.
  async function loadGifts(): Promise<PublicGift[] | null> {
    try {
      const res = await fetch("/api/gifts", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao carregar");
      setGifts(data.gifts);
      return data.gifts as PublicGift[];
    } catch (err: any) {
      setErrorMsg(err.message || "Não foi possível carregar a lista.");
      return null;
    }
  }

  useEffect(() => {
    loadGifts();

    // Mantém a lista atualizada mesmo se outra pessoa selecionar um item
    // enquanto esta página está aberta: atualiza a cada 15s e sempre que
    // a aba voltar a ficar visível.
    const interval = setInterval(loadGifts, 15000);
    function onVisible() {
      if (document.visibilityState === "visible") loadGifts();
    }
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Ao clicar em "Escolher este presente", confere a versão mais recente
  // antes de abrir a caixa de confirmação — se alguém já pegou o item
  // nesse meio-tempo, o card já aparece cinza e a caixa nem abre.
  async function handleSelectClick(gift: PublicGift) {
    const fresh = await loadGifts();
    const current = fresh?.find((g) => g.id === gift.id) ?? gift;
    if (current.selected) return;
    setModalGift(current);
  }

  const grouped = useMemo(() => {
    const map = new Map<string, PublicGift[]>();
    (gifts || []).forEach((g) => {
      const list = map.get(g.category) || [];
      list.push(g);
      map.set(g.category, list);
    });
    return map;
  }, [gifts]);

  const orderedCategories = useMemo(() => {
    const known = CATEGORY_ORDER.filter((c) => grouped.has(c));
    const extra = Array.from(grouped.keys()).filter(
      (c) => !CATEGORY_ORDER.includes(c)
    );
    return [...known, ...extra];
  }, [grouped]);

  if (errorMsg) {
    return (
      <p className="text-center text-clay py-16">
        {errorMsg}
      </p>
    );
  }

  if (!gifts) {
    return (
      <p className="text-center text-clay py-16 font-body">
        Carregando lista de presentes…
      </p>
    );
  }

  return (
    <>
      <div className="space-y-14">
        {orderedCategories.map((category) => (
          <section key={category}>
            <div className="flex items-center gap-3 mb-6">
              <span className="text-2xl">{CATEGORY_ICONS[category] || "🎁"}</span>
              <h2 className="font-display text-2xl md:text-3xl text-ink tracking-tight">
                {category}
              </h2>
              <div className="flex-1 divider-gold" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {grouped.get(category)!.map((gift) => (
                <GiftCard
                  key={gift.id}
                  gift={gift}
                  onSelect={() => handleSelectClick(gift)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>

      {modalGift && (
        <SelectModal
          gift={modalGift}
          onClose={() => setModalGift(null)}
          onConfirmed={() => {
            setModalGift(null);
            loadGifts();
          }}
          onConflict={() => loadGifts()}
        />
      )}
    </>
  );
}

function GiftCard({
  gift,
  onSelect,
}: {
  gift: PublicGift;
  onSelect: () => void;
}) {
  return (
    <div
      className={`card-surface rounded-2xl p-5 flex flex-col shadow-soft transition-all ${
        gift.selected ? "opacity-50 grayscale pointer-events-none" : ""
      }`}
    >
      <div className="flex items-start gap-3 mb-4">
        <div className="w-11 h-11 rounded-full bg-porcelain flex items-center justify-center text-lg shrink-0">
          🎁
        </div>
        <h3 className="font-display text-lg leading-snug text-ink pt-1">
          {gift.name}
        </h3>
      </div>

      <div className="mt-auto flex flex-col gap-2 pt-2">
        <a
          href={gift.link}
          target="_blank"
          rel="noopener noreferrer"
          className="text-center text-sm font-medium text-gold-600 border border-gold-300 rounded-full py-2 px-4 hover:bg-gold-50 transition-colors"
        >
          Ver produto
        </a>

        {gift.selected ? (
          <span className="text-center text-sm font-medium text-clay/80 bg-porcelain rounded-full py-2 px-4">
            Já selecionado
          </span>
        ) : (
          <button
            onClick={onSelect}
            className="text-center text-sm font-medium text-white bg-gold-500 hover:bg-gold-600 transition-colors rounded-full py-2 px-4"
          >
            Escolher este presente
          </button>
        )}
      </div>
    </div>
  );
}

function SelectModal({
  gift,
  onClose,
  onConfirmed,
  onConflict,
}: {
  gift: PublicGift;
  onClose: () => void;
  onConfirmed: () => void;
  onConflict: () => void;
}) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    if (!name.trim()) {
      setError("Digite seu nome para confirmar.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/select-gift", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: gift.id, name: name.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao confirmar");
      onConfirmed();
    } catch (err: any) {
      setError(err.message || "Não foi possível confirmar.");
      // Se alguém pegou o item enquanto esta pessoa preenchia o nome,
      // atualiza a lista por baixo dos panos: assim que fechar a caixa,
      // o card já aparece cinza, sem precisar recarregar a página.
      if (isAlreadyTakenError(err)) onConflict();
    } finally {
      setLoading(false);
    }
  }

  function isAlreadyTakenError(err: any) {
    return String(err.message || "").includes("já foi selecionado");
  }

  return (
    <div
      className="fixed inset-0 bg-ink/40 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <div
        className="bg-cream rounded-2xl max-w-sm w-full p-6 shadow-soft border border-gold-200"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="font-display text-xl text-ink mb-1">Confirmar escolha</h3>
        <p className="text-sm text-clay mb-4">{gift.name}</p>

        <label className="text-sm font-medium text-ink block mb-1">
          Seu nome
        </label>
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && confirm()}
          placeholder="Ex: Maria Silva"
          className="w-full border border-gold-200 rounded-lg px-3 py-2 mb-1 bg-white focus:border-gold-400 outline-none"
        />
        {error && <p className="text-sm text-red-600 mb-2">{error}</p>}

        <div className="flex gap-3 mt-4">
          <button
            onClick={onClose}
            className="flex-1 py-2 rounded-full border border-gold-200 text-ink hover:bg-porcelain transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={confirm}
            disabled={loading}
            className="flex-1 py-2 rounded-full bg-gold-500 text-white hover:bg-gold-600 transition-colors disabled:opacity-60"
          >
            {loading ? "Confirmando…" : "Confirmar"}
          </button>
        </div>
      </div>
    </div>
  );
}
