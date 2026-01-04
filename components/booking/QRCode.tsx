"use client";

import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface QRCodeProps {
  bookingCode: string;
  size?: number;
}

export function QRCode({ bookingCode, size = 200 }: QRCodeProps) {
  const downloadQR = () => {
    const svg = document.getElementById("qr-code-svg");
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    const img = new Image();

    img.onload = () => {
      canvas.width = size;
      canvas.height = size;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL("image/png");
      const downloadLink = document.createElement("a");
      downloadLink.download = `booking-qr-${bookingCode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = "data:image/svg+xml;base64," + btoa(svgData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Booking QR Code</CardTitle>
        <CardDescription>
          Scan this code at the departure point for quick verification
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <div className="p-4 bg-card rounded-lg border-2 border-dashed border-border">
          <QRCodeSVG
            id="qr-code-svg"
            value={bookingCode}
            size={size}
            level="H"
            includeMargin={true}
          />
        </div>
        <p className="font-mono text-lg font-bold">{bookingCode}</p>
        <Button onClick={downloadQR} variant="outline" size="sm">
          <Download className="h-4 w-4 mr-2" />
          Download QR Code
        </Button>
      </CardContent>
    </Card>
  );
}

