const profiles = {
  calm: {
    minScore: 0,
    maxScore: 39,
    signals: ["Facial cues: clear", "Voice profile: stable", "Interaction: consistent"]
  },
  mixed: {
    minScore: 40,
    maxScore: 69,
    signals: ["Facial cues: mixed", "Voice profile: elevated", "Interaction: unusual pause"]
  },
  elevated: {
    minScore: 70,
    maxScore: 100,
    signals: ["Facial cues: elevated", "Voice profile: strained", "Interaction: hesitant"]
  }
};

export function validateScreening(body, threshold) {
  const safeBody = body && typeof body === "object" ? body : {};
  const errors = [];
  const normalizedAmount = Number(safeBody.amount);

  if (!Number.isFinite(normalizedAmount) || !Number.isSafeInteger(normalizedAmount) || normalizedAmount < threshold) {
    errors.push(`Amount must be at least ₹${threshold.toLocaleString("en-IN")}.`);
  }

  const recipient = typeof safeBody.recipient === "string" ? safeBody.recipient.trim() : "";
  if (recipient.length < 2 || recipient.length > 80) {
    errors.push("Recipient must be between 2 and 80 characters.");
  }

  const profile = typeof safeBody.profile === "string" ? safeBody.profile : "";
  if (!Object.hasOwn(profiles, profile)) {
    errors.push("Choose a supported demo signal profile.");
  }

  if (safeBody.reference !== undefined && safeBody.reference !== null && (typeof safeBody.reference !== "string" || safeBody.reference.trim().length > 40)) {
    errors.push("Transaction reference must be 40 characters or fewer.");
  }

  return errors;
}

export function assessScreening(profileName, random = Math.random) {
  const profile = profiles[profileName];
  if (!profile) throw new Error("Unsupported screening profile.");
  const score = profile.minScore + Math.floor(random() * (profile.maxScore - profile.minScore + 1));
  return {
    score,
    level: score >= 70 ? "Elevated" : score >= 40 ? "Review" : "Low",
    quietReview: score >= 40,
    signals: profile.signals,
    message: score >= 40
      ? "A quiet review flag was raised. Payment settlement is not interrupted."
      : "No notable simulated duress indicators. Payment may continue."
  };
}
