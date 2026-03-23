import { useState, useRef, useEffect } from "react";
import { Phone, PhoneOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
// The pre-bundled CJS module exports { __esModule: true, default: VapiClass }
// so VapiSDK.default is the actual constructor
import VapiSDK from "@vapi-ai/web";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const VapiConstructor: new (key: string) => any =
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (VapiSDK as any)?.default ?? VapiSDK;

// ✅ Replace with your PUBLIC API Key from Vapi Dashboard → API Keys page
const VAPI_PUBLIC_KEY = "d74816a1-a359-4f01-a7a7-8a7a8636fa21";
const ASSISTANT_ID = "5d4f9203-a2fd-404d-bc1f-678e29ea167a";

type CallStatus = "idle" | "connecting" | "active";

const Index = () => {
  const [status, setStatus] = useState<CallStatus>("idle");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const vapiRef = useRef<any>(null);

  useEffect(() => {
    let vapi: any;
    try {
      vapi = new VapiConstructor(VAPI_PUBLIC_KEY);
      vapiRef.current = vapi;
    } catch (e) {
      console.error("[Vapi] constructor failed:", e);
      toast.error("Failed to initialize call SDK");
      return;
    }

    vapi.on("call-start", () => setStatus("active"));
    vapi.on("call-end", () => setStatus("idle"));
    vapi.on("error", (e: unknown) => {
      const msg = e instanceof Error ? e.message : "Call failed";
      toast.error(msg);
      setStatus("idle");
    });

    return () => {
      vapi.stop();
    };
  }, []);

  const startCall = async () => {
    try {
      setStatus("connecting");
      await vapiRef.current?.start(ASSISTANT_ID);
    } catch {
      toast.error("Failed to start call");
      setStatus("idle");
    }
  };

  const stopCall = () => {
    vapiRef.current?.stop();
    setStatus("idle");
  };

  const isActive = status === "active";
  const isConnecting = status === "connecting";

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
      fontFamily: "system-ui, -apple-system, sans-serif",
      boxSizing: "border-box",
    }}>
      <div style={{ width: "100%", maxWidth: "420px" }}>

        <div style={{
          width: 96,
          height: 96,
          borderRadius: "50%",
          margin: "0 auto 32px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: isActive ? "#fee2e2" : "#dbeafe",
          transition: "background 0.3s",
        }}>
          <Phone size={36} color={isActive ? "#dc2626" : "#1d4ed8"} />
        </div>

        <h1 style={{
          textAlign: "center",
          fontSize: 28,
          fontWeight: 700,
          margin: "0 0 8px",
          color: "#0f172a",
          letterSpacing: "-0.5px",
        }}>
          {isActive ? "Call in Progress" : isConnecting ? "Connecting..." : "Quick Call Connect"}
        </h1>

        <p style={{
          textAlign: "center",
          color: "#64748b",
          margin: "0 0 32px",
          fontSize: 15,
        }}>
          {isActive
            ? "You're connected. Click below to end the call."
            : "Click below to start a call with our AI assistant."}
        </p>

        {isActive ? (
          <button onClick={stopCall} style={{
            width: "100%",
            padding: "14px",
            borderRadius: 8,
            border: "none",
            background: "#dc2626",
            color: "#fff",
            fontSize: 16,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            boxSizing: "border-box",
          }}>
            <PhoneOff size={20} />
            End Call
          </button>
        ) : (
          <button onClick={startCall} disabled={isConnecting} style={{
            width: "100%",
            padding: "14px",
            borderRadius: 8,
            border: "none",
            background: isConnecting ? "#94a3b8" : "#1e293b",
            color: "#fff",
            fontSize: 16,
            fontWeight: 600,
            cursor: isConnecting ? "not-allowed" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            boxSizing: "border-box",
          }}>
            {isConnecting
              ? <Loader2 size={20} style={{ animation: "spin 1s linear infinite" }} />
              : <Phone size={20} />}
            {isConnecting ? "Connecting..." : "Start Call"}
          </button>
        )}

        <p style={{ textAlign: "center", fontSize: 12, color: "#94a3b8", marginTop: 16 }}>
          This call uses your browser's microphone.
        </p>
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        * { box-sizing: border-box; }
        body { margin: 0; }
      `}</style>
    </div>
  );
};

export default Index;
