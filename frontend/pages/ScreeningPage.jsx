import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ArrowRight, Camera, Check, ChevronRight, CircleHelp, Fingerprint,
  Info, LoaderCircle, LockKeyhole, ScanFace, ShieldCheck, Volume2
} from "lucide-react";
import { formatCurrency } from "../services/api-client.js";
import { PageHeader } from "../components/Layout.jsx";
import { RiskBadge } from "../components/Shared.jsx";

const initialForm = { amount: "1250000", recipient: "Northstar Ventures", reference: "", profile: "mixed" };

function waitForCameraFrame(video) {
  if (video.readyState >= 2 && video.videoWidth && video.videoHeight) return Promise.resolve();
  return new Promise((resolve, reject) => {
    let timeout;
    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeEventListener("loadeddata", check);
      video.removeEventListener("canplay", check);
      video.removeEventListener("resize", check);
    };
    const check = () => {
      if (video.readyState < 2 || !video.videoWidth || !video.videoHeight) return;
      cleanup();
      resolve();
    };
    video.addEventListener("loadeddata", check);
    video.addEventListener("canplay", check);
    video.addEventListener("resize", check);
    timeout = window.setTimeout(() => {
      cleanup();
      reject(new Error("The camera did not provide a frame. Check camera access and try again."));
    }, 10000);
    check();
  });
}

async function captureFrame(video) {
  await waitForCameraFrame(video);
  const scale = Math.min(1, 1280 / Math.max(video.videoWidth, video.videoHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(video.videoWidth * scale);
  canvas.height = Math.round(video.videoHeight * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Could not prepare the payment photo.");
  context.drawImage(video, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (photo) => photo ? resolve(photo) : reject(new Error("Could not capture the payment photo.")),
      "image/jpeg",
      0.82
    );
  });
}

export function ScreeningPage({ onScreen, onSaveEvidence, onNavigate }) {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [evidenceError, setEvidenceError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [continued, setContinued] = useState(false);
  const [busy, setBusy] = useState(false);
  const [cameraError, setCameraError] = useState("");
  const [capturingPhoto, setCapturingPhoto] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [photoUrl, setPhotoUrl] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const capturedPhotoRef = useRef(null);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => () => {
    if (photoUrl) URL.revokeObjectURL(photoUrl);
  }, [photoUrl]);

  function clearCapturedPhoto() {
    capturedPhotoRef.current = null;
    setCapturedPhoto(null);
    setPhotoUrl("");
  }

  async function capturePaymentPhoto() {
    if (capturingPhoto) return;
    setCapturingPhoto(true);
    setCameraError("");
    clearCapturedPhoto();
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is unavailable. Use a secure browser context and try again.");
      }
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user" }, audio: false });
      streamRef.current = stream;
      if (!videoRef.current) throw new Error("Camera capture is unavailable.");
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
      const photo = await captureFrame(videoRef.current);
      capturedPhotoRef.current = photo;
      setCapturedPhoto(photo);
      setPhotoUrl(URL.createObjectURL(photo));
    } catch (captureError) {
      setCameraError(captureError.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access and try again."
        : captureError.message);
    } finally {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (videoRef.current) videoRef.current.srcObject = null;
      setCapturingPhoto(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    setError("");
    setEvidenceError("");
    setResult(null);
    setSaved(false);
    setContinued(false);
    setEvidenceError("");
    setBusy(true);
    try {
      const response = await onScreen({ ...form, amount: Number(form.amount) });
      setResult(response);
      if (capturedPhotoRef.current) {
        await saveEvidence(response.transaction.id, capturedPhotoRef.current);
      } else if (response.assessment.quietReview) {
        await saveEvidence(response.transaction.id);
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusy(false);
    }
  }

  async function saveEvidence(transactionId, photo) {
    setSaving(true);
    setError("");
    setEvidenceError("");
    try {
      await onSaveEvidence(transactionId, photo);
      setSaved(true);
    } catch (requestError) {
      setError(requestError.message);
      setEvidenceError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader eyebrow="Authorization workflow" title="Transaction screening" description="Assess a high-value authorization for possible coercion. Your payment flow stays uninterrupted." action={<div className="threshold-chip"><ShieldCheck size={15} /><span>Threshold <strong>₹1 lakh</strong></span></div>} icon={Fingerprint} />
      <div className="workflow-steps"><Step number="01" title="Transaction details" active={!result} complete={!!result} /><span className="step-line" /><Step number="02" title="Safety assessment" active={!!result} complete={!!result} /><span className="step-line" /><Step number="03" title="Continue securely" active={continued} complete={continued} /></div>
      <div className="screening-layout">
        <section className="surface screening-form-card">
          <div className="card-title-row"><span className="form-step-icon"><LockKeyhole size={17} /></span><div><h2>Authorization details</h2><p>Only transfers at or above ₹1,00,000 are screened.</p></div><span className="required-note">* REQUIRED</span></div>
          <form className="screening-form" onSubmit={submit}>
            <label className="form-field"><span>Transfer amount <em>*</em></span><div className="currency-input"><span>₹</span><input type="number" min="100000" step="1" required value={form.amount} onChange={(event) => setForm({ ...form, amount: event.target.value })} /><small>INR</small></div><small className="field-hint">Minimum screening amount: ₹1,00,000</small></label>
            <label className="form-field"><span>Recipient name <em>*</em></span><input maxLength="80" required value={form.recipient} onChange={(event) => setForm({ ...form, recipient: event.target.value })} placeholder="Individual or organization" /><small className="field-hint">Enter the beneficiary shown on the transfer.</small></label>
            <label className="form-field"><span>Transaction reference</span><input maxLength="40" value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} placeholder="Auto-generated if left blank" /><small className="field-hint">Your internal payment reference, if available.</small></label>
            <fieldset className="form-field profile-field"><legend>Demo signal profile <em>*</em><button type="button" aria-label="About demo profiles"><CircleHelp size={14} /></button></legend>
              <div className="profile-options">
                <ProfileOption value="calm" current={form.profile} title="Calm" detail="Low · score 0–39" color="green" icon={ShieldCheck} onChange={(profile) => setForm({ ...form, profile })} />
                <ProfileOption value="mixed" current={form.profile} title="Mixed" detail="Review · score 40–69" color="amber" icon={Fingerprint} onChange={(profile) => setForm({ ...form, profile })} />
                <ProfileOption value="elevated" current={form.profile} title="Elevated" detail="Elevated · score 70–100" color="red" icon={ScanFace} onChange={(profile) => setForm({ ...form, profile })} />
              </div>
              <small className="field-hint">Profiles are illustrative; no sensor or AI model is connected.</small>
            </fieldset>
            <div className="photo-capture">
              <div className="photo-description"><strong>Payment photo</strong><small>Capture a still photo; no video is recorded. The photo is saved with this transaction after assessment.</small></div>
              <video className="camera-frame" ref={videoRef} autoPlay muted playsInline aria-hidden="true" />
              <button type="button" className="button button-secondary" onClick={capturePaymentPhoto} disabled={busy || capturingPhoto}>
                {capturingPhoto ? <LoaderCircle className="spin" size={14} /> : <Camera size={14} />}
                {capturingPhoto ? "Capturing photo…" : capturedPhoto ? "Retake payment photo" : "Capture payment photo"}
              </button>
              {cameraError && <div role="alert" className="camera-status">{cameraError}</div>}
              {photoUrl && <figure className="captured-image">
                <img src={photoUrl} alt="Captured payment evidence" />
                <figcaption>Photo captured and ready to save with this transaction.</figcaption>
              </figure>}
            </div>
            <div className="consent-note"><Info size={15} /><span>Screening runs quietly in the background. A higher risk does <strong>not</strong> block the payment or show a warning to the authorizer.</span></div>
            {error && <div role="alert" className="inline-error">{error}</div>}
            <div className="form-actions"><button type="button" className="button button-ghost" onClick={() => onNavigate("overview")}><ArrowLeft size={15} /> Cancel</button><button className="button button-primary" type="submit" disabled={busy || capturingPhoto}>{busy ? <LoaderCircle className="spin" size={16} /> : <Fingerprint size={16} />}{busy ? "Assessing signals…" : "Run safety assessment"}<ArrowRight size={15} /></button></div>
          </form>
        </section>
        <aside className="screening-aside">
          {result ? <AssessmentCard result={result} hasPhoto={!!capturedPhoto} saved={saved} saving={saving} saveError={evidenceError} continued={continued} onSave={() => saveEvidence(result.transaction.id, capturedPhotoRef.current)} onContinue={() => setContinued(true)} /> : <HowItWorks />}
          <div className="privacy-card"><span><LockKeyhole size={15} /></span><div><strong>Privacy by design</strong><p>The camera is used only when you click Capture payment photo; no video is recorded.</p></div></div>
        </aside>
      </div>
      <p className="demo-disclaimer"><ShieldCheck size={13} /> Demo only. No funds move, no bank is alerted, and no AI, microphone, IPFS, or blockchain service is connected. Captured payment photos and review/elevated evidence references are saved on this host.</p>
    </>
  );
}

function Step({ number, title, active, complete }) {
  return <div className={`workflow-step ${active ? "active" : ""} ${complete ? "complete" : ""}`}><span>{complete ? <Check size={13} /> : number}</span><strong>{title}</strong></div>;
}

function ProfileOption({ value, current, title, detail, color, icon: Icon, onChange }) {
  return <button type="button" className={`profile-option ${current === value ? "selected" : ""}`} onClick={() => onChange(value)} aria-pressed={current === value}><span className={`profile-icon ${color}`}><Icon size={16} /></span><span><strong>{title}</strong><small>{detail}</small></span><i /></button>;
}

function HowItWorks() {
  const rows = [
    { icon: ScanFace, title: "Facial cues", description: "Expression & liveness" },
    { icon: Volume2, title: "Voice analysis", description: "Stress & prosody" },
    { icon: Fingerprint, title: "Behavioral patterns", description: "Hesitation & interaction" }
  ];
  return <article className="surface how-card"><div className="section-kicker">IN THE BACKGROUND</div><h3>How screening works</h3><p className="how-intro">Multiple signal categories contribute to a single risk estimate.</p><div className="how-signal-list">{rows.map(({ icon: Icon, title, description }) => <div key={title}><span className="how-icon"><Icon size={16} /></span><span><strong>{title}</strong><small>{description}</small></span><span className="how-ok"><Check size={13} /></span></div>)}</div><div className="how-outcome"><ShieldCheck size={15} /><span><strong>Payment stays in motion</strong><small>Elevated scores trigger a discreet review.</small></span></div><button className="how-link" type="button"><span>Learn about our approach</span><ChevronRight size={14} /></button></article>;
}

function AssessmentCard({ result, hasPhoto, saved, saving, saveError, continued, onSave, onContinue }) {
  const { assessment, transaction } = result;
  const scoreTone = assessment.score >= 70 ? "high" : assessment.score >= 40 ? "medium" : "low";
  return <article className="surface assessment-card">
    <div className="assessment-header"><span className="section-kicker">SCREENING COMPLETE</span><span className="secure-label"><i /> PRIVATE</span></div>
    <div className="assessment-score-row"><div className={`assessment-gauge ${scoreTone}`}><div><strong>{assessment.score}</strong><small>/100</small></div></div><div><RiskBadge score={assessment.score} /><p>Coercion risk estimate</p></div></div>
    <div className={`assessment-outcome ${assessment.quietReview ? "watch" : "clear"}`}><span>{assessment.quietReview ? <Fingerprint size={15} /> : <ShieldCheck size={15} />}</span><div><strong>{assessment.quietReview ? "Quiet review signal raised" : "No notable indicators"}</strong><small>{assessment.message}</small></div></div>
    <div className="assessment-details"><div className="detail-title">SIGNAL BREAKDOWN <span>SIMULATED</span></div>{assessment.signals.map((signal) => <div className="assessment-signal" key={signal}><span>{signal.split(":")[0]}</span><strong>{signal.split(":")[1]}</strong></div>)}</div>
    <div className="assessment-transaction"><span>TRANSACTION</span><strong>{transaction.id}</strong><span>{transaction.recipient} <i>·</i> {formatCurrency(transaction.amount)}</span></div>
    {continued && <div className="inline-success"><Check size={14} /> Demo payment marked as continued. No funds moved.</div>}
    <div className="assessment-actions">
      <button className="button button-success" type="button" onClick={onContinue} disabled={continued}><Check size={15} />{continued ? "Payment continued" : "Continue payment"}</button>
      {saving && <p className="saved-note">{hasPhoto ? "Saving payment photo…" : "Saving evidence automatically…"}</p>}
      {saved && <p className="saved-note">{hasPhoto ? "Payment photo and evidence reference saved on this host." : "Evidence reference automatically saved on this host."}</p>}
      {assessment.quietReview && !saving && !saved && !saveError && <p className="saved-note">Evidence will be saved automatically.</p>}
      {(hasPhoto || assessment.quietReview) && saveError && !saving && !saved && <button className="button button-secondary" type="button" onClick={onSave}><LockKeyhole size={14} />Retry evidence save</button>}
    </div>
  </article>;
}
