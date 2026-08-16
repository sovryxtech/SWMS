import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Download, RefreshCw, QrCode, AlertCircle } from 'lucide-react';
import apiClient from '@/api/client';

interface BillQRCodeProps {
  billId: number;
  billNumber: string;
  initialQrUrl?: string;
  initialExpiresAt?: string;
}

export default function BillQRCode({ billId, billNumber, initialQrUrl, initialExpiresAt }: BillQRCodeProps) {
  const [qrUrl, setQrUrl] = useState<string | null>(initialQrUrl || null);
  const [expiresAt, setExpiresAt] = useState<string | null>(initialExpiresAt || null);
  const [loading, setLoading] = useState(false);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    if (!qrUrl) {
      fetchQRCode();
    }
  }, [billId]);

  useEffect(() => {
    if (expiresAt) {
      const expiry = new Date(expiresAt);
      setIsExpired(expiry < new Date());
    }
  }, [expiresAt]);

  const fetchQRCode = async () => {
    setLoading(true);
    try {
      const response = await apiClient.get(`/bills/${billId}/qr-code`);
      if (response.data.success) {
        setQrUrl(response.data.data.qr_url);
        setExpiresAt(response.data.data.qr_expires_at);
      }
    } catch (error: any) {
      console.error('Failed to load QR code:', error.response?.data?.message || error.message);
      alert('Failed to load QR code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const regenerateQRCode = async () => {
    setLoading(true);
    try {
      const response = await apiClient.post(`/bills/${billId}/qr-generate`);
      if (response.data.success) {
        setQrUrl(response.data.data.qr_url);
        setExpiresAt(response.data.data.qr_expires_at);
        alert('QR code regenerated successfully');
      }
    } catch (error: any) {
      console.error('Failed to regenerate QR code:', error.response?.data?.message || error.message);
      alert('Failed to regenerate QR code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const downloadQRCode = () => {
    if (!qrUrl) return;

    const svg = document.getElementById(`qr-code-${billId}`) as HTMLElement;
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `bill-${billNumber}-qr.png`;
          link.click();
          URL.revokeObjectURL(url);
        }
      });
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const copyToClipboard = () => {
    if (!qrUrl) return;
    
    navigator.clipboard.writeText(qrUrl);
    alert('Payment URL copied to clipboard!');
  };

  if (loading && !qrUrl) {
    return (
      <Card className="p-6">
        <div className="flex items-center justify-center py-8">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <QrCode className="h-5 w-5" />
            <h3 className="text-lg font-semibold">QR Code Payment</h3>
          </div>
          <p className="text-sm text-gray-600">Scan this code to pay online</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={regenerateQRCode}
          disabled={loading}
        >
          {loading ? (
            <RefreshCw className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <RefreshCw className="h-4 w-4 mr-2" />
              Regenerate
            </>
          )}
        </Button>
      </div>

      {isExpired && (
        <div className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
            <p className="text-sm text-red-800">
              This QR code has expired. Click "Regenerate" to create a new one.
            </p>
          </div>
        </div>
      )}

      {qrUrl && (
        <div className="space-y-4">
          <div className="flex justify-center p-6 bg-white border-2 border-gray-200 rounded-lg">
            <QRCodeSVG
              id={`qr-code-${billId}`}
              value={qrUrl}
              size={200}
              level="H"
              includeMargin
            />
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">
              Expires: {expiresAt ? new Date(expiresAt).toLocaleDateString() : 'N/A'}
            </p>
            <p className="text-xs text-gray-500">
              Bill: {billNumber}
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={downloadQRCode}
              className="flex-1"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
            <Button
              variant="outline"
              onClick={copyToClipboard}
              className="flex-1"
            >
              Copy Link
            </Button>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-3 rounded-lg">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-blue-600 mt-0.5" />
              <p className="text-xs text-blue-800">
                Print this QR code on the bill receipt. Customers can scan it to pay online using eSewa, Khalti, or other payment methods.
              </p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
