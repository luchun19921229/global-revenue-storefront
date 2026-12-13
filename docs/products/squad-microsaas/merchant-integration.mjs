import assert from "node:assert/strict";

/**
 * Audit observed invoice-number events against the last confirmed number.
 * Events use { invoiceNumber, test, orderId, attachmentIncluded }.
 * Blank or null invoiceNumber means no number was observed.
 */
export function calculateInvoiceAudit({ lastIssued, events }) {
  if (!Number.isSafeInteger(lastIssued) || lastIssued < 0) {
    throw new TypeError("lastIssued must be a non-negative safe integer");
  }
  if (!Array.isArray(events)) {
    throw new TypeError("events must be an array");
  }

  const numberedEvents = events.filter(
    (event) => event.invoiceNumber !== null && event.invoiceNumber !== undefined && event.invoiceNumber !== ""
  );

  for (const event of numberedEvents) {
    if (!Number.isSafeInteger(event.invoiceNumber) || event.invoiceNumber < 1) {
      throw new TypeError("invoiceNumber must be a positive safe integer");
    }
  }

  const counts = new Map();
  for (const event of numberedEvents) {
    counts.set(event.invoiceNumber, (counts.get(event.invoiceNumber) ?? 0) + 1);
  }

  const uniqueAboveBaseline = [...counts.keys()]
    .filter((number) => number > lastIssued)
    .sort((a, b) => a - b);
  const highest = Math.max(lastIssued, ...uniqueAboveBaseline);
  const gaps = [];
  let cursor = lastIssued + 1;

  for (const number of uniqueAboveBaseline) {
    if (number > cursor) gaps.push({ from: cursor, to: number - 1 });
    cursor = Math.max(cursor, number + 1);
  }
  if (highest >= cursor) gaps.push({ from: cursor, to: highest });

  const missingCount = gaps.reduce((total, range) => total + range.to - range.from + 1, 0);
  const nextCandidate = highest < Number.MAX_SAFE_INTEGER ? highest + 1 : null;

  return {
    lastIssued,
    eventCount: events.length,
    numberedEventCount: numberedEvents.length,
    uniqueAssignedCount: counts.size,
    duplicateAssignments: [...counts.values()].reduce((total, count) => total + count - 1, 0),
    testAssignedNumbers: numberedEvents.filter((event) => event.test === true).length,
    unknownTestNoAttachment: numberedEvents.filter(
      (event) => event.test === true &&
        String(event.orderId ?? "").trim() === "0" &&
        event.attachmentIncluded !== true
    ).length,
    withoutNumber: events.length - numberedEvents.length,
    atOrBeforeBaseline: numberedEvents.filter((event) => event.invoiceNumber <= lastIssued).length,
    highest,
    nextCandidate,
    missingCount,
    gaps
  };
}

export function formatInvoiceNumber(value, locale = "en-US") {
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new TypeError("value must be a non-negative safe integer");
  }
  return new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(value);
}

if (process.argv.includes("--self-test")) {
  const events = [
    { invoiceNumber: 115, test: true, orderId: "0", attachmentIncluded: false },
    { invoiceNumber: 116, test: true, orderId: "0", attachmentIncluded: false },
    { invoiceNumber: 117, test: true, orderId: "0", attachmentIncluded: false }
  ];
  const sample = calculateInvoiceAudit({ lastIssued: 114, events });
  assert.equal(sample.testAssignedNumbers, 3);
  assert.equal(sample.unknownTestNoAttachment, 3);
  assert.equal(sample.missingCount, 0);
  assert.equal(sample.nextCandidate, 118);
  assert.equal(formatInvoiceNumber(sample.nextCandidate), "118");

  const gap = calculateInvoiceAudit({
    lastIssued: 114,
    events: [{ invoiceNumber: 117, test: false, orderId: "42", attachmentIncluded: true }]
  });
  assert.deepEqual(gap.gaps, [{ from: 115, to: 116 }]);
  assert.equal(gap.missingCount, 2);

  const duplicate = calculateInvoiceAudit({
    lastIssued: 4,
    events: [
      { invoiceNumber: 5, test: false },
      { invoiceNumber: 5, test: true }
    ]
  });
  assert.equal(duplicate.duplicateAssignments, 1);
  console.log("SELF_TEST_OK");
}