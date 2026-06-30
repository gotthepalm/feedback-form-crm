export const serviceOptions = [
  { id: "consulting", name: "Консультация" },
  { id: "implementation", name: "Внедрение CRM" },
  { id: "integration", name: "Интеграция" },
  { id: "support", name: "Поддержка" },
] as const;

export type ServiceId = (typeof serviceOptions)[number]["id"];

export const serviceIds = serviceOptions.map((service) => service.id) as [
  ServiceId,
  ...ServiceId[],
];
