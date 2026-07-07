import React from "react";
import { useQuery } from "@/hooks";
import { getSettingByKey } from "@/services/settings";
import { Download, Share2, QrCode } from "lucide-react";

type Size = "sm" | "md" | "lg";

interface QRConfig {
  enabled?: boolean;
  provider?: string;
  merchant_id?: string;
  image?: string;
}

export default function QrPanel({
  amount,
  size = "md",
  className,
}: {
  amount?: number;
  size?: Size;
  className?: string;
}) {
  const { data: qrConfig, initialLoading } = useQuery<QRConfig | null>({
    key: "settings.payment.qr",
    fetcher: async () => {
      const res = await getSettingByKey("payment.qr");
      return res ? (res.value as QRConfig) : null;
    },
    ttl: 0,
  });

  if (initialLoading) return null;
  const cfg = qrConfig as QRConfig | null;
  if (!cfg || !cfg.enabled) return null;

  const image = cfg.image as string | undefined;
  const provider = cfg.provider as string | undefined;

  const sizes: Record<Size, number> = { sm: 80, md: 200, lg: 320 };
  const imgSize = sizes[size];

  function handleDownload() {
    if (!image) return;
    const a = document.createElement("a");
    a.href = image;
    a.download = `swms-qr-${provider ?? "qr"}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleShare() {
    if (!image) return;
    try {
      // Try Web Share API first (only works with secure contexts and some browsers)
      const nav = navigator as Navigator & {
        share?: (data: {
          title?: string;
          text?: string;
          url?: string;
        }) => Promise<void>;
      };
      if (nav.share) {
        await nav.share({
          title: "Pay water bill",
          text: `Pay Rs. ${amount ?? ""}`,
          url: image,
        });
        return;
      }
      // Fallback: open image in new tab so user can share/save
      window.open(image, "_blank");
    } catch {
      window.open(image, "_blank");
    }
  }

  return (
    <div className={`flex flex-col items-center gap-3 ${className ?? ""}`}>
      <div
        className={`rounded-xl border ${size === "sm" ? "p-2" : "p-4"} bg-white`}
      >
        {image ? (
          <img
            src={image}
            alt="Payment QR"
            width={imgSize}
            height={imgSize}
            style={{ display: "block", width: imgSize, height: imgSize }}
          />
        ) : (
          <div
            style={{ width: imgSize, height: imgSize }}
            className="grid place-items-center bg-slate-50 rounded-lg p-2"
          >
            <div className="text-slate-400">
              <QrCode className="h-8 w-8" />
            </div>
          </div>
        )}
      </div>

      <div className="text-center">
        {amount != null && (
          <p className="text-sm font-extrabold text-slate-900">
            Rs. {amount.toLocaleString()}
          </p>
        )}
        <p className="text-xs text-slate-500">
          Scan to pay{provider ? ` — ${provider}` : ""}
        </p>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={handleDownload}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold bg-white hover:bg-slate-50"
        >
          <Download className="h-3.5 w-3.5" /> Download QR
        </button>
        <button
          onClick={handleShare}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold bg-white hover:bg-slate-50"
        >
          <Share2 className="h-3.5 w-3.5" /> Share
        </button>
      </div>
    </div>
  );
}
