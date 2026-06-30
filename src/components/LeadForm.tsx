"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useForm } from "react-hook-form";
import { serviceOptions } from "@/lib/services";
import { leadFormSchema, type LeadFormValues } from "@/lib/validation/lead";
import { clsx } from "clsx";

const defaultValues: LeadFormValues = {
  name: "",
  phone: "",
  email: "",
  serviceId: "consulting",
  comment: "",
};

type ApiSuccess = { id: string; message: string };

type ApiError = { message?: string; errors?: Record<string, string[]> };

async function createLead(values: LeadFormValues): Promise<ApiSuccess> {
  const response = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(values),
  });

  const payload = (await response.json().catch(() => ({}))) as ApiSuccess | ApiError;

  if (!response.ok) {
    throw new Error("message" in payload && payload.message ? payload.message : "Не удалось отправить заявку");
  }

  return payload as ApiSuccess;
}

function formatPhoneInput(value: string) {
  return value.replace(/[^+0-9\s().-]/g, "").slice(0, 20);
}

export function LeadForm() {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadFormSchema),
    defaultValues,
    mode: "onBlur",
  });

  const mutation = useMutation({
    mutationFn: createLead,
    onSuccess: () => reset(defaultValues),
  });

  const isLoading = mutation.status === "pending";
  const status = mutation.status;

  return (
    <div className="w-full rounded-lg bg-white p-5 shadow-soft sm:p-6 lg:p-8">
      <div className="mb-6 flex flex-col gap-2 sm:mb-8">
        <h2 className="text-2xl font-semibold text-ink">Новая заявка</h2>
        <p className="text-sm leading-6 text-muted">Заполните поля, и заявка будет сохранена в CRM.</p>
      </div>

      {status === "success" ? (
        <div className="mb-6 flex items-start gap-3 rounded-md border border-teal-200 bg-teal-50 p-4 text-teal-900" role="status">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Заявка отправлена</p>
            <p className="mt-1 text-sm">Мы сохранили обращение и скоро свяжемся с клиентом.</p>
          </div>
        </div>
      ) : null}

      {status === "error" ? (
        <div className="mb-6 flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-4 text-red-900" role="alert">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Заявка не отправлена</p>
            <p className="mt-1 text-sm">{mutation.error.message}</p>
          </div>
        </div>
      ) : null}

      <form className="grid gap-5" onSubmit={handleSubmit((values) => mutation.mutate(values))} noValidate>
        <FormField label="Имя" error={errors.name?.message}>
          <input
            className={inputClass(Boolean(errors.name))}
            placeholder="Алексей Иванов"
            autoComplete="name"
            disabled={isLoading}
            {...register("name")}
          />
        </FormField>

        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Телефон" error={errors.phone?.message}>
            <input
              className={inputClass(Boolean(errors.phone))}
              placeholder="+380 67 123 45 67"
              autoComplete="tel"
              inputMode="tel"
              disabled={isLoading}
              {...register("phone", {
                onChange: (event) => setValue("phone", formatPhoneInput(event.target.value), { shouldValidate: true }),
              })}
            />
          </FormField>

          <FormField label="Email" error={errors.email?.message}>
            <input
              className={inputClass(Boolean(errors.email))}
              placeholder="client@example.com"
              autoComplete="email"
              inputMode="email"
              disabled={isLoading}
              {...register("email")}
            />
          </FormField>
        </div>

        <FormField label="Тип услуги" error={errors.serviceId?.message}>
          <select className={inputClass(Boolean(errors.serviceId))} disabled={isLoading} {...register("serviceId")}>
            {serviceOptions.map((service) => (
              <option key={service.id} value={service.id}>
                {service.name}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Комментарий" error={errors.comment?.message}>
          <textarea
            className={clsx(inputClass(Boolean(errors.comment)), "min-h-32 resize-y")}
            placeholder="Кратко опишите задачу клиента"
            disabled={isLoading}
            {...register("comment")}
          />
        </FormField>

        <button
          type="submit"
          disabled={isLoading}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-brand px-5 text-sm font-semibold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-brand focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
        >
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
          {isLoading ? "Отправка" : status === "error" ? "Повторить отправку" : "Отправить заявку"}
        </button>
      </form>
    </div>
  );
}

function FormField({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-2">
      <span className="text-sm font-medium text-ink">{label}</span>
      {children}
      <span className="min-h-5 text-sm text-red-600" aria-live="polite">
        {error ?? ""}
      </span>
    </label>
  );
}

function inputClass(hasError: boolean) {
  return clsx(
    "min-h-11 w-full rounded-md border bg-white px-3 py-2 text-base text-ink outline-none transition placeholder:text-slate-400 disabled:bg-slate-100",
    "focus:border-brand focus:ring-2 focus:ring-teal-700/15",
    hasError ? "border-red-400" : "border-slate-300",
  );
}
