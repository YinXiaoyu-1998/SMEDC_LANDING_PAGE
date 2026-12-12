export const plan = { monthly: 4800, stores: 10, extraStore: 160, setup: 3000 };

export function quote(stores: number) {
  const monthly = plan.monthly + Math.max(0, stores - plan.stores) * plan.extraStore;
  return { monthly, first: monthly + plan.setup };
}

export const yuan = new Intl.NumberFormat("zh-CN", {
  style: "currency",
  currency: "CNY",
  currencyDisplay: "narrowSymbol",
  maximumFractionDigits: 0
}).format;
