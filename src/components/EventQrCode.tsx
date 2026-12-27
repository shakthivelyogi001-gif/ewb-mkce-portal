"use client";

import { useEffect, useRef, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Download, QrCode, Share2, Check } from "lucide-react";

interface EventQrCodeProps {
  eventId: string;
  eventTitle: string;
}

export function EventQrCode({ eventId, eventTitle }: EventQrCodeProps) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUrl(`${window.location.origin}/events/${eventId}`);
  }, [eventId]);

  const handleDownloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;

    // Composite crisp poster-ready PNG with white margin and title caption
    const out = document.createElement("canvas");
    const pad = 48;
    const footer = 56;
    out.width = canvas.width + pad * 2;
    out.height = canvas.height + pad * 2 + footer;
    const ctx = out.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, out.width, out.height);
    ctx.drawImage(canvas, pad, pad);

    ctx.fillStyle = "#0B0F17";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EWB India — MKCE Chapter", out.width / 2, canvas.height + pad + 26);

    ctx.fillStyle = "#475569";
    ctx.font = "12px sans-serif";
    const truncated = eventTitle.length > 38 ? `${eventTitle.slice(0, 38)}…` : eventTitle;
    ctx.fillText(truncated, out.width / 2, canvas.height + pad + 46);

    const link = document.createElement("a");
    link.download = `ewb-mkce-qr-${eventId.slice(0, 8)}.png`;
    link.href = out.toDataURL("image/png");
    link.click();
  };

  const handleCopy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="glass-card rounded-2xl p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-white">
        <QrCode className="h-4 w-4 text-emerald-400" />
        Event Share QR Code
      </div>
      <p className="mt-1 text-xs text-slate-400">
        Scan or download PNG for posters, standees, and event brochures.
      </p>

      <div
        ref={canvasWrapRef}
        className="mt-4 flex items-center justify-center rounded-xl bg-white p-4"
      >
        {url ? (
          <QRCodeCanvas
            value={url}
            size={180}
            level="H"
            fgColor="#0B0F17"
            bgColor="#ffffff"
          />
        ) : (
          <div className="h-[180px] w-[180px] animate-pulse rounded-lg bg-slate-200" />
        )}
      </div>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleDownloadPng}
          disabled={!url}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          Download QR PNG
        </button>
        <button
          type="button"
          onClick={handleCopy}
          disabled={!url}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-blue-500/40 hover:bg-blue-500/10"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
          {copied ? "Event Link Copied" : "Copy Event Link"}
        </button>
      </div>
    </div>
  );
}

