export type PaymentMethod = "credit_card" | "paypal" | "bank_transfer";

export type PaymentResult = {
  status: "Approved" | "Completed" | "Pending" | "Declined";
  message: string;
  transactionId: string;
};

export type PaymentStrategy = {
  method: PaymentMethod;
  label: string;
  description: string;
  process: (amount: number) => PaymentResult;
};

function generateId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
}

export const creditCardStrategy: PaymentStrategy = {
  method: "credit_card",
  label: "Kredittkort",
  description: "Betaling med Visa/Mastercard. Øyeblikkelig godkjenning.",
  process: (amount) => ({
    status: "Approved",
    message: `Belastet ${amount.toLocaleString("no-NO")} kr på kort **** **** **** 1234 (utl. 12/27)`,
    transactionId: generateId("CC"),
  }),
};

export const paypalStrategy: PaymentStrategy = {
  method: "paypal",
  label: "PayPal",
  description: "Betaling via PayPal-konto. Omdirigerer til PayPal for godkjenning.",
  process: (amount) => ({
    status: "Completed",
    message: `PayPal-betaling på ${amount.toLocaleString("no-NO")} kr fullført fra bruker@example.com`,
    transactionId: generateId("PP"),
  }),
};

export const bankTransferStrategy: PaymentStrategy = {
  method: "bank_transfer",
  label: "Bankoverføring",
  description: "Betaling via bankoverføring. Tar 1–3 virkedager å behandle.",
  process: (amount) => ({
    status: "Pending",
    message: `Overføring på ${amount.toLocaleString("no-NO")} kr initiert til kontonr. 1234.56.78901. Vennligst betal innen 3 virkedager.`,
    transactionId: generateId("BT"),
  }),
};

export const strategies: PaymentStrategy[] = [
  creditCardStrategy,
  paypalStrategy,
  bankTransferStrategy,
];

export function processPayment(strategy: PaymentStrategy, amount: number): PaymentResult {
  return strategy.process(amount);
}
