import { z } from "zod";
import { serviceIds } from "@/lib/services";

const phoneRegex = /^\+?[0-9\s().-]{10,20}$/;

export const leadFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Введите имя минимум из 2 символов")
    .max(120, "Имя не должно быть длиннее 120 символов"),
  phone: z
    .string()
    .trim()
    .regex(phoneRegex, "Введите корректный телефон, например +380 67 123 45 67"),
  email: z
    .string()
    .trim()
    .email("Введите корректный email")
    .max(254, "Email слишком длинный")
    .transform((email) => email.toLowerCase()),
  serviceId: z.enum(serviceIds, {
    required_error: "Выберите тип услуги",
    invalid_type_error: "Выберите тип услуги",
  }),
  comment: z
    .string()
    .trim()
    .max(2000, "Комментарий не должен быть длиннее 2000 символов")
    .nullish()
    .transform((comment) => (comment ? comment : null)),
});

export type LeadFormValues = z.input<typeof leadFormSchema>;
export type LeadCreateInput = z.output<typeof leadFormSchema>;
