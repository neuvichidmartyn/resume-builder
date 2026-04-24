import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(251,191,36,0.14),_transparent_32%),linear-gradient(180deg,_#fafaf9_0%,_#f5f5f4_100%)] px-4">
      <main className="w-full max-w-3xl rounded-[36px] border border-zinc-200 bg-white/80 p-8 shadow-sm backdrop-blur sm:p-12">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-zinc-400">
          Конструктор резюме
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
          Быстрая основа для редактирования резюме
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
          Этот MVP уже сохраняет данные, показывает живой предпросмотр и готов к
          дальнейшему расширению без перестройки архитектуры.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            className="inline-flex h-11 items-center justify-center rounded-xl bg-zinc-950 px-5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            href="/builder"
          >
            Открыть конструктор
          </Link>
          <Link
            className="inline-flex h-11 items-center justify-center rounded-xl border border-zinc-200 bg-white px-5 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-50"
            href="/builder"
          >
            Перейти к редактору
          </Link>
        </div>
      </main>
    </div>
  );
}
