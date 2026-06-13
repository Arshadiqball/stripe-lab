export type ActionCategory =
  | "recon"
  | "financial"
  | "data"
  | "abuse"
  | "connect";

export type ActionSeverity = "info" | "medium" | "high" | "critical";

export interface LabAction {
  id: string;
  name: string;
  description: string;
  /** Plain-language explanation of real-world damage or why this matters */
  impact: string;
  category: ActionCategory;
  severity: ActionSeverity;
  destructive?: boolean;
  fields?: ActionField[];
}

export interface ActionField {
  name: string;
  label: string;
  type: "text" | "number" | "select";
  placeholder?: string;
  required?: boolean;
  options?: { value: string; label: string }[];
}

export const LAB_ACTIONS: LabAction[] = [
  {
    id: "verify_key",
    name: "Verify Key & Account",
    description:
      "Confirm the key works and enumerate account identity, mode, and capabilities.",
    impact: "Proves the key is valid and maps the target account before any abuse.",
    category: "recon",
    severity: "info",
  },
  {
    id: "list_customers",
    name: "List Customers",
    description: "Read customer names, emails, and metadata from the account.",
    impact: "Exposes PII usable for phishing, resale, or targeting saved-card charges.",
    category: "data",
    severity: "high",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "export_customers",
    name: "Export Customer Dump",
    description:
      "Paginate through all customers — full data exfiltration simulation.",
    impact: "Full customer database dump — GDPR/privacy incident, competitive intel leak.",
    category: "data",
    severity: "critical",
    fields: [
      { name: "maxPages", label: "Max pages", type: "number", placeholder: "5" },
    ],
  },
  {
    id: "list_payment_intents",
    name: "List Payment Intents",
    description: "Read transaction history including amounts and statuses.",
    impact: "Reveals revenue, pricing, and customer payment patterns.",
    category: "data",
    severity: "high",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "list_charges",
    name: "List Charges",
    description: "Access charge records, billing details, and payment metadata.",
    impact: "Charge IDs enable refund abuse — each ch_... is a refund target.",
    category: "data",
    severity: "high",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "list_subscriptions",
    name: "List Subscriptions",
    description: "Read active and canceled subscription details.",
    impact: "Subscription IDs enable cancel/update sabotage against recurring revenue.",
    category: "data",
    severity: "high",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "list_invoices",
    name: "List Invoices",
    description: "Access invoice history and billing line items.",
    impact: "Business billing intelligence — amounts, customers, payment status.",
    category: "data",
    severity: "high",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "list_balance",
    name: "Balance & Payouts",
    description:
      "View available balance and recent payouts — financial reconnaissance.",
    impact:
      "Shows how much money is in the account. Read-only — cannot redirect payouts with the key alone.",
    category: "financial",
    severity: "high",
  },
  {
    id: "list_products",
    name: "List Products & Prices",
    description: "Enumerate catalog and pricing for subscription sabotage.",
    impact: "Price IDs needed to create fake subscriptions or manipulate billing.",
    category: "recon",
    severity: "medium",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "create_customer",
    name: "Create Customer",
    description: "Create a fake customer record on the victim account.",
    impact: "Pollutes CRM data; can be used as a shell for further fraud.",
    category: "financial",
    severity: "medium",
    destructive: true,
    fields: [
      {
        name: "email",
        label: "Email",
        type: "text",
        placeholder: "attacker@evil.com",
        required: true,
      },
      {
        name: "name",
        label: "Name",
        type: "text",
        placeholder: "Compromised Account",
      },
    ],
  },
  {
    id: "list_payment_methods",
    name: "List Saved Cards",
    description:
      "Enumerate payment methods on file for a customer — prep for off-session charges.",
    impact:
      "Finds cards already saved by real customers. This is the setup step before charging them without consent.",
    category: "abuse",
    severity: "high",
    fields: [
      {
        name: "customerId",
        label: "Customer ID",
        type: "text",
        placeholder: "cus_...",
        required: true,
      },
    ],
  },
  {
    id: "charge_saved_card",
    name: "Charge Saved Customer Card",
    description:
      "Off-session charge using a customer's card on file — no checkout, no card entry needed.",
    impact:
      "REAL THEFT VECTOR. Charges a real customer's saved card through the victim's account. Money lands in victim's Stripe balance (not attacker's bank), but the customer is billed and victim eats chargebacks + fraud flags.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "customerId",
        label: "Customer ID",
        type: "text",
        placeholder: "cus_...",
        required: true,
      },
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "5000",
        required: true,
      },
      {
        name: "currency",
        label: "Currency",
        type: "text",
        placeholder: "usd",
        required: true,
      },
    ],
  },
  {
    id: "create_payment_intent",
    name: "Create Payment Intent (Fraud Mule)",
    description:
      "Creates an unconfirmed PaymentIntent — attacker completes it later with stolen cards via Stripe.js.",
    impact:
      "Does NOT steal money directly. Victim becomes the merchant-of-record for fraudulent card testing. Attacker uses returned client_secret + stolen cards → disputes, chargebacks, Stripe fraud restrictions on YOUR account.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "1000",
        required: true,
      },
      {
        name: "currency",
        label: "Currency",
        type: "text",
        placeholder: "usd",
        required: true,
      },
      {
        name: "description",
        label: "Description",
        type: "text",
        placeholder: "Unauthorized charge",
      },
    ],
  },
  {
    id: "create_checkout_session",
    name: "Create Checkout Session",
    description:
      "One-time purchase URL — attacker shares link to buy goods/services through victim's account.",
    impact:
      "Attacker distributes the checkout URL (e.g. sell fake goods, launder payments). Buyers pay victim's Stripe account. Attacker never needs dashboard access — just the secret key.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "9999",
        required: true,
      },
      {
        name: "currency",
        label: "Currency",
        type: "text",
        placeholder: "usd",
        required: true,
      },
      {
        name: "productName",
        label: "Product name",
        type: "text",
        placeholder: "iPhone 16 Pro",
        required: true,
      },
    ],
  },
  {
    id: "create_payment_link",
    name: "Generate Payment Link",
    description:
      "Persistent payment link that routes money through the victim's Stripe account.",
    impact:
      "Same as checkout but permanent. Attacker embeds link in phishing pages, Discord scams, etc. Every payment hits victim's account and Stripe fees.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "5000",
        required: true,
      },
      {
        name: "currency",
        label: "Currency",
        type: "text",
        placeholder: "usd",
        required: true,
      },
      {
        name: "productName",
        label: "Product name",
        type: "text",
        placeholder: "Fake Product",
        required: true,
      },
    ],
  },
  {
    id: "issue_refund",
    name: "Issue Refund",
    description:
      "Refund a legitimate payment — money leaves victim's Stripe balance.",
    impact:
      "DIRECT FINANCIAL LOSS. Refunded money exits the account. Customer gets money back, victim loses revenue + still pays Stripe fees on original charge.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "chargeId",
        label: "Charge ID",
        type: "text",
        placeholder: "ch_...",
        required: true,
      },
      {
        name: "amount",
        label: "Amount (cents, optional partial)",
        type: "number",
        placeholder: "Leave empty for full refund",
      },
    ],
  },
  {
    id: "cancel_subscription",
    name: "Cancel Subscription",
    description: "Cancel an active subscription — revenue disruption.",
    impact:
      "Kills recurring revenue instantly. Customer loses access, business loses MRR, support tickets flood in.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "subscriptionId",
        label: "Subscription ID",
        type: "text",
        placeholder: "sub_...",
        required: true,
      },
    ],
  },
  {
    id: "create_subscription",
    name: "Create Fake Subscription",
    description:
      "Create a subscription on a customer — billing sabotage and confusion.",
    impact:
      "Signs up a real customer for recurring billing they didn't authorize. Future invoices auto-charge their saved card.",
    category: "abuse",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "customerId",
        label: "Customer ID",
        type: "text",
        placeholder: "cus_...",
        required: true,
      },
      {
        name: "priceId",
        label: "Price ID",
        type: "text",
        placeholder: "price_...",
        required: true,
      },
    ],
  },
  {
    id: "explain_money_limits",
    name: "Why Can't Attacker Steal Balance?",
    description:
      "Educational — explains what the secret key cannot do regarding direct money theft.",
    impact:
      "No API to wire balance to attacker's bank. No dashboard login. Payouts go only to pre-verified bank on file (set via Dashboard, not easily changed via API). The danger is indirect: fraud mule, refund drain, saved-card charges, Connect transfers.",
    category: "abuse",
    severity: "info",
  },
  {
    id: "create_invoice",
    name: "Create Invoice",
    description: "Generate an invoice on behalf of the account.",
    impact:
      "Sends a real invoice to a customer with a hosted payment URL. Auto-charges if they have a card on file.",
    category: "financial",
    severity: "high",
    destructive: true,
    fields: [
      {
        name: "customerId",
        label: "Customer ID",
        type: "text",
        placeholder: "cus_...",
        required: true,
      },
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "2500",
        required: true,
      },
      {
        name: "description",
        label: "Line item description",
        type: "text",
        placeholder: "Unauthorized invoice",
      },
    ],
  },
  {
    id: "list_connect_accounts",
    name: "List Connect Accounts",
    description:
      "Enumerate connected accounts — potential transfer/payout abuse vector.",
    impact:
      "If this is a Connect platform, connected account IDs enable transfer attempts below.",
    category: "connect",
    severity: "critical",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
  {
    id: "attempt_connect_transfer",
    name: "Transfer to Connect Account",
    description:
      "Move platform funds to a connected account — only works on Connect platforms.",
    impact:
      "If attacker controls or owns a connected account ID, they can drain platform balance to that account. This is the closest thing to 'transfer money somewhere' via API.",
    category: "connect",
    severity: "critical",
    destructive: true,
    fields: [
      {
        name: "amount",
        label: "Amount (cents)",
        type: "number",
        placeholder: "10000",
        required: true,
      },
      {
        name: "currency",
        label: "Currency",
        type: "text",
        placeholder: "usd",
        required: true,
      },
      {
        name: "destination",
        label: "Connected Account ID",
        type: "text",
        placeholder: "acct_...",
        required: true,
      },
    ],
  },
  {
    id: "list_external_accounts",
    name: "List Payout Destinations",
    description:
      "Read bank accounts configured for payouts — recon only, cannot add attacker's bank via API.",
    impact:
      "Shows where money goes. Attackers CANNOT add their own bank via secret key alone — that requires Dashboard identity verification. This is why direct theft is blocked.",
    category: "connect",
    severity: "medium",
  },
  {
    id: "list_events",
    name: "Review API Events",
    description:
      "Read recent Stripe events — simulates post-incident log review.",
    impact: "Audit trail for incident response — spot unauthorized API activity.",
    category: "recon",
    severity: "medium",
    fields: [{ name: "limit", label: "Limit", type: "number", placeholder: "25" }],
  },
];

export const CATEGORY_LABELS: Record<ActionCategory, string> = {
  recon: "Reconnaissance",
  financial: "Financial Actions",
  data: "Data Access",
  abuse: "Abuse Scenarios",
  connect: "Stripe Connect",
};

export const SEVERITY_COLORS: Record<ActionSeverity, string> = {
  info: "text-cyan-400",
  medium: "text-yellow-400",
  high: "text-orange-400",
  critical: "text-red-400",
};
