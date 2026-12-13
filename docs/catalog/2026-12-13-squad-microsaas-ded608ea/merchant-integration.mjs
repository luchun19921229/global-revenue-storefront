import assert from "node:assert/strict";

const supportedCurrencies = new Set(["USD", "CNY"]);

function requireSafeInteger(value, label) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`${label} must be a safe integer`);
  }
}

/**
 * Calculate component line totals and reconcile them with an optional
 * signed adjustment, using integer minor currency units (cents/fen).
 *
 * Each item: { name: string, quantity: non-negative integer,
 *              unitPriceCents: non-negative integer }
 */
export function calculateBreakdown(items, { adjustmentCents = 0 } = {}) {
  if (!Array.isArray(items)) {
    throw new TypeError("items must be an array");
  }
  requireSafeInteger(adjustmentCents, "adjustmentCents");

  let subtotalCents = 0;
  const rows = items.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new TypeError(`items[${index}] must be an object`);
    }
    const { name, quantity, unitPriceCents } = item;
    if (typeof name !== "string") {
      throw new TypeError(`items[${index}].name must be a string`);
    }
    requireSafeInteger(quantity, `items[${index}].quantity`);
    requireSafeInteger(unitPriceCents, `items[${index}].unitPriceCents`);
    if (quantity < 0 || unitPriceCents < 0) {
      throw new RangeError(`items[${index}] quantity and unit price must be non-negative`);
    }

    const lineTotalCents = quantity * unitPriceCents;
    requireSafeInteger(lineTotalCents, `items[${index}].lineTotalCents`);
    subtotalCents += lineTotalCents;
    requireSafeInteger(subtotalCents, "subtotalCents");

    return { name, quantity, unitPriceCents, lineTotalCents };
  });

  const totalCents = subtotalCents + adjustmentCents;
  requireSafeInteger(totalCents, "totalCents");
  if (totalCents < 0) {
    throw new RangeError("totalCents cannot be negative");
  }

  return { rows, subtotalCents, adjustmentCents, totalCents };
}

/** Format an integer amount in cents/fen as USD or CNY. */
export function formatMoney(amountCents, currency = "USD", locale = "en") {
  requireSafeInteger(amountCents, "amountCents");
  if (!supportedCurrencies.has(currency)) {
    throw new RangeError(`Unsupported currency: ${currency}`);
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    currencyDisplay: "symbol",
  }).format(amountCents / 100);
}

if (process.argv.includes("--self-test")) {
  const result = calculateBreakdown(
    [
      { name: "Frame", quantity: 1, unitPriceCents: 12000 },
      { name: "Sensor", quantity: 2, unitPriceCents: 1850 },
      { name: "Fastener set", quantity: 1, unitPriceCents: 625 },
    ],
    { adjustmentCents: -325 },
  );

  assert.deepEqual(result, {
    rows: [
      { name: "Frame", quantity: 1, unitPriceCents: 12000, lineTotalCents: 12000 },
      { name: "Sensor", quantity: 2, unitPriceCents: 1850, lineTotalCents: 3700 },
      { name: "Fastener set", quantity: 1, unitPriceCents: 625, lineTotalCents: 625 },
    ],
    subtotalCents: 16325,
    adjustmentCents: -325,
    totalCents: 16000,
  });
  assert.equal(formatMoney(16000, "USD", "en-US"), "$160.00");
  assert.equal(formatMoney(16000, "CNY", "zh-CN"), "¥160.00");
  assert.throws(
    () => calculateBreakdown([{ name: "Invalid", quantity: -1, unitPriceCents: 100 }]),
    RangeError,
  );
  assert.throws(
    () => calculateBreakdown([{ name: "Overflow", quantity: Number.MAX_SAFE_INTEGER, unitPriceCents: 2 }]),
    TypeError,
  );

  console.log("SELF_TEST_OK");
}