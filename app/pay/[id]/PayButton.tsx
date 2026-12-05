"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type RzResponse = Record<string, string>;
type RzInstance = {
  open: () => void;
  on: (event: string, cb: (r: { error?: { description?: string } }) => void) => void;
};
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RzInstance;
  }
}

function loadScript() {
  return new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

type Applied = { code: string; discount: number; final: number };
const JSON_HEADERS = { "Content-Type": "application/json" };

export default function PayButton({ appointmentId, amount }: { appointmentId: string; amount: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState<Applied | null>(null);
  const [cMsg, setCMsg] = useState("");
  const shown = applied ? applied.final : amount;

  async function apply() {
    setCMsg("");
    const r = await fetch("/api/pay/coupon", {
      method: "POST",
      headers: JSON_HEADERS,
      body: JSON.stringify({ appointmentId, code }),
    });
    const j = await r.json();
    if (!r.ok) {
      setApplied(null);
      setCMsg(j.error || "That code could not be applied.");
      return;
    }
    setApplied({ code: j.code, discount: j.discount, final: j.final });
  }

  function removeCode() {
    setApplied(null);
    setCode("");
    setCMsg("");
  }

  async function pay() {
    setBusy(true);
    setMsg("");
    try {
      if (!(await loadScript()) || !window.Razorpay) throw new Error("Could not load the payment window.");
      const r = await fetch("/api/pay/order", {
        method: "POST",
        headers: JSON_HEADERS,
        body: JSON.stringify({ appointmentId, code: applied ? applied.code : "" }),
      });
      const o = await r.json();
      if (!r.ok) throw new Error(o.error || "Could not start payment.");

      const rz = new window.Razorpay({
        key: o.keyId,
        order_id: o.orderId,
        amount: o.amount,
        currency: "INR",
        name: "Care for You",
        description: "Teleconsultation",
        method: { upi: true, card: false, netbanking: false, wallet: false, emi: false, paylater: false },
        config: {
          display: {
            blocks: { upi: { name: "Pay with UPI", instruments: [{ method: "upi" }] } },
            sequence: ["block.upi"],
            preferences: { show_default_blocks: false },
          },
        },
        handler: async (resp: RzResponse) => {
          const v = await fetch("/api/pay/verify", {
            method: "POST",
            headers: JSON_HEADERS,
            body: JSON.stringify(resp),
          });
          if (v.ok) {
            router.push("/appointments");
            router.refresh();
          } else {
            setMsg("Payment received. Your booking will be confirmed within a minute. Check My appointments.");
            setBusy(false);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rz.on("payment.failed", (e) => {
        setMsg(e.error?.description || "Payment failed. Please try again.");
        setBusy(false);
      });
      rz.open();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div>
      <div style={{ margin: "12px 0" }}>
        <label>Have a coupon code?
          <input
            value={code}
            onChange={(e) => { setCode(e.target.value.toUpperCase()); setApplied(null); setCMsg(""); }}
            placeholder="Enter code"
            style={{ display: "block", width: "100%", padding: 8, margin: "6px 0", fontSize: 16 }}
          />
        </label>
        <button type="button" onClick={apply} disabled={busy || code.trim().length < 4} style={{ padding: "8px 14px" }}>
          Apply
        </button>{" "}
        {applied && <button type="button" onClick={removeCode} style={{ padding: "8px 14px" }}>Remove</button>}
        {applied && (
          <p style={{ color: "#1b7a4a" }}>
            Code {applied.code} applied. You save ₹{applied.discount}.
          </p>
        )}
        {cMsg && <p role="alert" style={{ color: "#b3261e" }}>{cMsg}</p>}
      </div>
      <button type="button" onClick={pay} disabled={busy} style={{ padding: "10px 18px", fontSize: 16 }}>
        {busy ? "Please wait..." : `Pay ₹${shown} by UPI`}
      </button>
      {msg && <p role="alert" style={{ color: "#b3261e" }}>{msg}</p>}
    </div>
  );
}
