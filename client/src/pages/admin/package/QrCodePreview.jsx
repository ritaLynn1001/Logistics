import React, { useMemo } from "react";
import QRCode from "react-qr-code";

const QRCodePreview = React.memo(({ packageInfo }) => {
  const qrValue = useMemo(() => {
    const data = {
      id: packageInfo.packageId || "PKG001",
      sender: packageInfo.senderName,
      receiver: packageInfo.receiverName,
      type: packageInfo.type,
      weight: packageInfo.weight
        ? `${Number(packageInfo.weight).toFixed(2)} kg`
        : "0.00 kg",
      status: packageInfo.status || "Pending",
    };
    return JSON.stringify(data);
  }, [packageInfo]);

  return (
    <div className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0]/80 rounded-2xl p-5 flex flex-col items-center justify-between min-w-[200px]">
      <h4 className="text-center text-xs font-bold text-[#64748B] tracking-wide mb-4">
        QR Code Preview
      </h4>

      {/* Scannable QR Container */}
      <div className="p-3 bg-white rounded-xl border border-[#E2E8F0]/60 shadow-sm flex items-center justify-center">
        <QRCode
          value={qrValue}
          size={128}
          level="M"
          className="w-32 h-32"
          fgColor="#1E293B"
          bgColor="#FFFFFF"
        />
      </div>

      <div className="mt-4 text-center">
        <p className="text-xs font-bold text-[#1E293B] mb-1">
          {packageInfo.packageId || "PKG001"}
        </p>
        <span className="inline-flex items-center px-3 py-0.5 text-[11px] font-bold text-[#D97706] bg-[#FFF3E5] rounded-full capitalize">
          {packageInfo.status || "Pending"}
        </span>
      </div>
    </div>
  );
});

QRCodePreview.displayName = "QRCodePreview";
export default QRCodePreview;
