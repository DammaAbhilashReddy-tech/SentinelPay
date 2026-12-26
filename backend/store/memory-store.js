const transactions = [
  { id: "TXN-2026-10479", recipient: "Meridian Property", initials: "MP", amount: 1840000, risk: 18, status: "Settled", time: "14:32:08", signals: ["Facial cues: clear", "Voice profile: stable", "Interaction: consistent"] },
  { id: "TXN-2026-10476", recipient: "Asterion Labs", initials: "AL", amount: 5600000, risk: 72, status: "Settled", time: "13:51:44", signals: ["Facial cues: elevated", "Voice profile: strained", "Interaction: hesitant"] },
  { id: "TXN-2026-10471", recipient: "Oak & Reed LLP", initials: "OR", amount: 1120000, risk: 24, status: "Settled", time: "12:16:21", signals: ["Facial cues: clear", "Voice profile: stable", "Interaction: consistent"] },
  { id: "TXN-2026-10465", recipient: "Bluefern Capital", initials: "BC", amount: 2480000, risk: 56, status: "Settled", time: "11:08:33", signals: ["Facial cues: mixed", "Voice profile: elevated", "Interaction: unusual pause"] },
  { id: "TXN-2026-10458", recipient: "Halcyon Systems", initials: "HS", amount: 3250000, risk: 14, status: "Settled", time: "10:26:12", signals: ["Facial cues: clear", "Voice profile: stable", "Interaction: consistent"] },
  { id: "TXN-2026-10442", recipient: "Arbor & Finch", initials: "AF", amount: 1760000, risk: 81, status: "Settled", time: "09:48:57", signals: ["Facial cues: elevated", "Voice profile: strained", "Interaction: hesitant"] }
];

let evidence = [
  { id: "CID-DEMO-7F3A91C2", transactionId: "TXN-2026-10476", recipient: "Asterion Labs", amount: 5600000, risk: 72, time: "13:51:44", network: "Sepolia · simulated" },
  { id: "CID-DEMO-2B8D40E1", transactionId: "TXN-2026-10465", recipient: "Bluefern Capital", amount: 2480000, risk: 56, time: "11:08:33", network: "Sepolia · simulated" },
  { id: "CID-DEMO-91CE55A7", transactionId: "TXN-2026-10442", recipient: "Arbor & Finch", amount: 1760000, risk: 81, time: "09:48:57", network: "Sepolia · simulated" }
];

let screeningSequence = 1;

export const store = {
  listTransactions() {
    return transactions;
  },
  listEvidence() {
    return evidence;
  },
  restoreEvidence(records) {
    const restoredIds = new Set(records.map((record) => record.id));
    evidence = [...records, ...evidence.filter((record) => !restoredIds.has(record.id))];
  },
  getMetrics() {
    return {
      screeningsToday: 248,
      elevatedRisk: 12,
      evidenceStored: 86,
      avgScreeningTime: "1.4s",
      riskTrend: [32, 44, 36, 58, 48, 70, 61, 52, 78, 64, 48, 56],
      monitoredAccounts: 1842,
      uptime: "99.98%"
    };
  },
  createScreening(input, assessment) {
    const transaction = {
      id: input.reference || `SP-${new Date().getFullYear()}-${String(screeningSequence++).padStart(5, "0")}`,
      recipient: input.recipient,
      initials: input.recipient.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase(),
      amount: input.amount,
      risk: assessment.score,
      status: "Settled",
      time: new Date().toLocaleTimeString("en-IN", { hour12: false }),
      signals: assessment.signals
    };
    transactions.unshift(transaction);
    return transaction;
  },
  createEvidence(transaction, mediaType = "", contentType = "") {
    const reference = {
      id: `CID-DEMO-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
      transactionId: transaction.id,
      recipient: transaction.recipient,
      amount: transaction.amount,
      risk: transaction.risk,
      time: new Date().toLocaleTimeString("en-IN", { hour12: false }),
      network: "Sepolia · simulated"
    };
    if (mediaType === "image") {
      reference.imageType = contentType;
      reference.imageUrl = `/api/evidence/${encodeURIComponent(reference.id)}/image`;
    } else if (mediaType === "clip") {
      reference.clipType = contentType;
      reference.clipUrl = `/api/evidence/${encodeURIComponent(reference.id)}/clip`;
    }
    evidence.unshift(reference);
    return reference;
  },
  removeEvidence(id) {
    evidence = evidence.filter((record) => record.id !== id);
  }
};
