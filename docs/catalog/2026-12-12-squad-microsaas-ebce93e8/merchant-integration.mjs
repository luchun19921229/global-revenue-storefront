import assert from "node:assert/strict";

/**
 * Calculate a fixed tax-inclusive shipping charge allocated across cart tax rates.
 * Item unitPrice values are tax-inclusive; taxRate is expressed as a percentage.
 * Allocation weights may be based on net or gross product values.
 */
export function calculateShippingVat({
  items,
  shippingGross,
  currency = "EUR",
  allocationBasis = "net",
}) {
  if (!Array.isArray(items) || items.length === 0) {
    throw new TypeError("items must be a non-empty array");
  }
  if (allocationBasis !== "net" && allocationBasis !== "gross") {
    throw new RangeError('allocationBasis must be "net" or "gross"');
  }
  const toCents = (value, label) => {
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      throw new TypeError(`${label} must be a finite non-negative number`);
    }
    return Math.round(value * 100 + 1e-8);
  };
  const shippingCents = toCents(shippingGross, "shippingGross");
  const groups = new Map();

  for (const [index, item] of items.entries()) {
    if (!item || typeof item !== "object") {
      throw new TypeError(`items[${index}] must be an object`);
    }
    const { name = "Item", quantity, unitPrice, taxRate } = item;
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity <= 0) {
      throw new TypeError(`items[${index}].quantity must be a positive number`);
    }
    if (typeof taxRate !== "number" || !Number.isFinite(taxRate) || taxRate < 0) {
      throw new TypeError(`items[${index}].taxRate must be a finite non-negative percentage`);
    }

    const unitCents = toCents(unitPrice, `items[${index}].unitPrice`);
    const productGross = Math.round(unitCents * quantity + 1e-8);
    const productNet = Math.round(productGross / (1 + taxRate / 100) + 1e-8);
    const key = String(taxRate);
    const group = groups.get(key) ?? {
      taxRate,
      productGross: 0,
      productNet: 0,
      shippingGross: 0,
      shippingNet: 0,
      shippingVat: 0,
      weight: 0,
      names: [],
      remainder: 0,
    };
    group.productGross += productGross;
    group.productNet += productNet;
    if (name) group.names.push(String(name));
    groups.set(key, group);
  }

  const buckets = [...groups.values()];
  for (const bucket of buckets) {
    bucket.weight = allocationBasis === "net" ? bucket.productNet : bucket.productGross;
  }
  const totalWeight = buckets.reduce((sum, bucket) => sum + bucket.weight, 0);
  if (totalWeight <= 0) {
    throw new RangeError("cart product values must have a positive allocation weight");
  }

  let assignedCents = 0;
  for (const bucket of buckets) {
    const exactShare = (shippingCents * bucket.weight) / totalWeight;
    bucket.shippingGross = Math.floor(exactShare);
    bucket.remainder = exactShare - bucket.shippingGross;
    assignedCents += bucket.shippingGross;
  }

  const remainderOrder = [...buckets].sort((a, b) => b.remainder - a.remainder);
  for (let i = 0; i < shippingCents - assignedCents; i += 1) {
    remainderOrder[i].shippingGross += 1;
  }

  for (const bucket of buckets) {
    bucket.shippingNet = Math.round(
      bucket.shippingGross / (1 + bucket.taxRate / 100) + 1e-8,
    );
    bucket.shippingVat = bucket.shippingGross - bucket.shippingNet;
    delete bucket.remainder;
  }

  const shippingNet = buckets.reduce((sum, bucket) => sum + bucket.shippingNet, 0);
  const shippingVat = buckets.reduce((sum, bucket) => sum + bucket.shippingVat, 0);

  return {
    currency,
    allocationBasis,
    shippingGross: shippingCents / 100,
    shippingNet: shippingNet / 100,
    shippingVat: shippingVat / 100,
    buckets: buckets.map(({ ...bucket }) => ({
      ...bucket,
      productGross: bucket.productGross / 100,
      productNet: bucket.productNet / 100,
      shippingGross: bucket.shippingGross / 100,
      shippingNet: bucket.shippingNet / 100,
      shippingVat: bucket.shippingVat / 100,
      weight: bucket.weight / 100,
    })),
  };
}

/** Format a numeric amount with the requested currency and locale. */
export function formatMoney(amount, currency = "EUR", locale = "en-GB") {
  if (typeof amount !== "number" || !Number.isFinite(amount)) {
    throw new TypeError("amount must be a finite number");
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

if (process.argv.includes("--self-test")) {
  const mixed = calculateShippingVat({
    items: [
      { name: "Food supplements", quantity: 1, unitPrice: 113.5, taxRate: 13.5 },
      { name: "Accessories and apparel", quantity: 1, unitPrice: 125.5, taxRate: 25.5 },
    ],
    shippingGross: 9.99,
  });

  assert.equal(mixed.shippingGross, 9.99);
  assert.equal(mixed.buckets.reduce((sum, bucket) => sum + bucket.shippingGross, 0), 9.99);
  assert.equal(mixed.shippingNet + mixed.shippingVat, 9.99);
  assert.deepEqual(
    mixed.buckets.map(({ shippingGross, shippingNet, shippingVat }) => ({
      shippingGross,
      shippingNet,
      shippingVat,
    })),
    [
      { shippingGross: 5, shippingNet: 4.41, shippingVat: 0.59 },
      { shippingGross: 4.99, shippingNet: 3.98, shippingVat: 1.01 },
    ],
  );

  const singleRate = calculateShippingVat({
    items: [{ quantity: 2, unitPrice: 10, taxRate: 13.5 }],
    shippingGross: 9.99,
  });
  assert.equal(singleRate.shippingNet, 8.8);
  assert.equal(singleRate.shippingVat, 1.19);
  assert.throws(() => calculateShippingVat({ items: [], shippingGross: 9.99 }), TypeError);
  assert.equal(formatMoney(9.99, "EUR", "en-GB"), "€9.99");
  console.log("SELF_TEST_OK");
}