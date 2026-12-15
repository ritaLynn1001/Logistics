import React from "react";
import PreviewDetails from "./PreviewDetails";
import QRCodePreview from "./QrCodePreview";

const STATUS_ITEMS = [
  {
    label: "Pending",
    desc: "Package is waiting to be picked up",
    color: "bg-[#F59E0B]",
  },
  {
    label: "Delivering",
    desc: "Package is in delivery process",
    color: "bg-[#2563EB]",
  },
  {
    label: "Received",
    desc: "Package has been successfully received",
    color: "bg-[#10B981]",
  },
];

const Preview = React.memo(({ packageInfo }) => {
  return (
    <div className="w-full bg-white border border-[#E8EDF5] rounded-2xl p-6 shadow-[0_2px_12px_rgba(0,0,0,0.015)]">
      <h3 className="text-base font-bold text-[#1E293B] mb-5">
        Preview Screen
      </h3>

      {/* Two-Column Grid: Details & QR */}
      <div className="flex flex-col sm:flex-row gap-4">
        <PreviewDetails packageInfo={packageInfo} />
        <QRCodePreview packageInfo={packageInfo} />
      </div>

      {/* Status Guide Footer */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <h5 className="text-xs font-bold text-[#1E293B] mb-3">
          QR Code Status
        </h5>
        <div className="space-y-3">
          {STATUS_ITEMS.map((item) => (
            <div key={item.label} className="flex items-start gap-3">
              <span
                className={`w-2.5 h-2.5 rounded-full mt-1 shrink-0 ${item.color}`}
              />
              <div>
                <p className="text-xs font-bold text-[#1E293B] leading-none mb-0.5">
                  {item.label}
                </p>
                <p className="text-[10px] text-[#94A3B8]">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
});

Preview.displayName = "Preview";
export default Preview;
