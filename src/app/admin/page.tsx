import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const adminSessionCookie = "crm_admin_session";

type AdminPageProps = {
  searchParams?: Promise<{ error?: string }>;
};

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const params = await searchParams;
  const isAuthenticated = await hasAdminSession();

  if (!isAuthenticated) {
    return <AdminLogin hasError={params?.error === "1"} />;
  }

  const leads = await prisma.lead.findMany({
    orderBy: { createdAt: "desc" },
    include: { service: true },
    take: 100,
  });

  return (
    <main className="min-h-screen bg-surface px-4 py-6 sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-7xl">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold text-ink">Заявки</h1>
            <p className="mt-2 text-sm text-muted">Последние 100 обращений из CRM.</p>
          </div>
          <div className="rounded-md border border-slate-200 bg-white px-4 py-3 text-sm text-muted shadow-sm">
            Всего на странице: <span className="font-semibold text-ink">{leads.length}</span>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm sm:min-w-[980px]">
              <thead className="hidden bg-slate-100 text-xs uppercase tracking-normal text-slate-600 sm:table-header-group">
                <tr>
                  <th className="px-4 py-3 font-semibold">ID</th>
                  <th className="px-4 py-3 font-semibold">Имя</th>
                  <th className="px-4 py-3 font-semibold">Телефон</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Тип услуги</th>
                  <th className="px-4 py-3 font-semibold">Комментарий</th>
                  <th className="px-4 py-3 font-semibold">Дата создания</th>
                </tr>
              </thead>
              <tbody className="grid gap-3 p-3 sm:table-row-group sm:divide-y sm:divide-slate-100 sm:p-0">
                {leads.map((lead) => (
                  <tr key={lead.id} className="grid gap-3 rounded-md border border-slate-200 p-4 align-top hover:bg-slate-50 sm:table-row sm:border-0 sm:p-0">
                    <td data-label="ID" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 break-all font-mono text-xs text-slate-600 before:font-sans before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:max-w-40 sm:px-4 sm:py-4 sm:before:content-none">{lead.id}</td>
                    <td data-label="Имя" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 font-medium text-ink before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:px-4 sm:py-4 sm:before:content-none">{lead.name}</td>
                    <td data-label="Телефон" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 text-slate-700 before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:px-4 sm:py-4 sm:before:content-none">{lead.phone}</td>
                    <td data-label="Email" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 break-all text-slate-700 before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:px-4 sm:py-4 sm:before:content-none">{lead.email}</td>
                    <td data-label="Тип услуги" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 text-slate-700 before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:px-4 sm:py-4 sm:before:content-none">{lead.service.name}</td>
                    <td data-label="Комментарий" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 whitespace-pre-wrap text-slate-700 before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:max-w-sm sm:px-4 sm:py-4 sm:before:content-none">{lead.comment ?? "Нет комментария"}</td>
                    <td data-label="Дата" className="grid min-w-0 grid-cols-[6.5rem_minmax(0,1fr)] gap-3 text-slate-700 before:font-semibold before:text-slate-500 before:content-[attr(data-label)] sm:table-cell sm:px-4 sm:py-4 sm:before:content-none">{formatDate(lead.createdAt)}</td>
                  </tr>
                ))}
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="block px-4 py-10 text-center text-muted sm:table-cell">
                      Заявок пока нет.
                    </td>
                  </tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </main>
  );
}

async function loginAction(formData: FormData) {
  "use server";

  const username = String(formData.get("username") ?? "");
  const password = String(formData.get("password") ?? "");
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    redirect("/admin?error=1");
  }

  if (!safeEqual(username, expectedUsername) || !safeEqual(password, expectedPassword)) {
    redirect("/admin?error=1");
  }

  const cookieStore = await cookies();
  cookieStore.set(adminSessionCookie, createAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: 60 * 60 * 8,
  });

  redirect("/admin");
}

async function hasAdminSession() {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    return false;
  }

  const cookieStore = await cookies();
  const session = cookieStore.get(adminSessionCookie)?.value;

  return Boolean(session && safeEqual(session, createAdminToken()));
}

function AdminLogin({ hasError }: { hasError: boolean }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-surface px-4 py-8 sm:px-6 lg:px-8">
      <section className="w-full max-w-md rounded-lg bg-white p-6 shadow-soft sm:p-8">
        <div className="mb-6">
          <p className="text-sm font-medium text-teal-800">Админ-панель</p>
          <h1 className="mt-2 text-3xl font-semibold text-ink">Вход</h1>
          <p className="mt-2 text-sm leading-6 text-muted">Введите логин и пароль администратора.</p>
        </div>

        {hasError ? (
          <div className="mb-5 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            Неверный логин или пароль.
          </div>
        ) : null}

        <form action={loginAction} className="grid gap-5">
          <label className="grid gap-2">
            <span className="text-sm font-medium text-ink">Логин</span>
            <input
              name="username"
              className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-teal-700/15"
              autoComplete="username"
              required
            />
          </label>

          <label className="grid gap-2">
            <span className="text-sm font-medium text-ink">Пароль</span>
            <input
              name="password"
              type="password"
              className="min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-base text-ink outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-teal-700/15"
              autoComplete="current-password"
              required
            />
          </label>

          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-md bg-brand px-5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2"
          >
            Войти
          </button>
        </form>
      </section>
    </main>
  );
}

function createAdminToken() {
  return createHash("sha256")
    .update(`${process.env.ADMIN_USERNAME}:${process.env.ADMIN_PASSWORD}`)
    .digest("hex");
}

function safeEqual(value: string, expected: string) {
  const valueBuffer = Buffer.from(value);
  const expectedBuffer = Buffer.from(expected);

  return valueBuffer.length === expectedBuffer.length && timingSafeEqual(valueBuffer, expectedBuffer);
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("ru-RU", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
