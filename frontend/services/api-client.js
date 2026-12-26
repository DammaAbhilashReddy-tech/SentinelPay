async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });
  const result = await response.json();
  if (!response.ok) {
    const message = result.details?.join(" ") || result.error || "The request could not be completed.";
    throw new Error(message);
  }
  return result;
}

export const api = {
  overview: () => request("/overview"),
  transactions: (filters = {}) => request(`/transactions?${new URLSearchParams(filters)}`),
  evidence: () => request("/evidence"),
  screen: (payload) => request("/screenings", { method: "POST", body: JSON.stringify(payload) }),
  saveEvidence: (transactionId, image) => image
    ? request(`/evidence/${encodeURIComponent(transactionId)}/image`, { method: "POST", headers: { "Content-Type": image.type }, body: image })
    : request("/evidence", { method: "POST", body: JSON.stringify({ transactionId }) })
};

export const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
