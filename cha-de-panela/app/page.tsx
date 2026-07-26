import PublicGiftGrid from "@/components/PublicGiftGrid";

export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="max-w-5xl mx-auto px-6 pt-16 pb-10 text-center">
        <p className="uppercase tracking-[0.3em] text-xs text-gold-600 mb-4">
          Chá de Panela
        </p>
        <h1 className="font-display italic text-4xl md:text-5xl text-ink mb-4">
          Nossa lista de presentes
        </h1>
        <div className="w-16 h-px bg-gold-400 mx-auto mb-4" />
        <p className="text-clay max-w-md mx-auto">
          Escolha um presente da lista abaixo. Assim que alguém escolhe um
          item, ele fica marcado como já selecionado — sem repetições!
        </p>
      </header>

      <div className="max-w-5xl mx-auto px-6 pb-24">
        <PublicGiftGrid />
      </div>

      <footer className="text-center pb-10">
        <a href="/admin" className="text-xs text-clay/60 hover:text-clay">
          área administrativa
        </a>
      </footer>
    </main>
  );
}
