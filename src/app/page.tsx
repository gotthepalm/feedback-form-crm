import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto grid w-full max-w-6xl gap-8 lg:min-h-[calc(100vh-3rem)] lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <div className="space-y-6 py-4 sm:py-8">
          <div className="inline-flex items-center rounded-full border border-teal-700/20 bg-white/70 px-4 py-2 text-sm font-medium text-teal-800 shadow-sm">
            CRM заявки
          </div>
          <div className="max-w-xl space-y-4">
            <h1 className="text-4xl font-semibold tracking-normal text-ink sm:text-5xl lg:text-6xl">
              Форма обратной связи
            </h1>
            <p className="text-base leading-7 text-muted sm:text-lg">
              Собирайте обращения клиентов, сохраняйте их в CRM и отслеживайте новые заявки в закрытой админ-панели.
            </p>
          </div>
          <Link
            href="/admin"
            className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-ink shadow-sm transition hover:border-brand hover:text-brand focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
          >
            Перейти в админ-панель
          </Link>
        </div>
        <LeadForm />
      </section>
    </main>
  );
}
