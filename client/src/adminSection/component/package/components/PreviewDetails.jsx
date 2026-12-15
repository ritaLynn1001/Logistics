import React from "react";

const PreviewDetails = React.memo(({ packageInfo }) => {
  const formattedWeight = packageInfo.weight
    ? `${Number(packageInfo.weight).toFixed(2)} kg`
    : "0.00 kg";

  return (
    <div className="flex-1 bg-[#F8FAFC] border border-[#E2E8F0]/80 rounded-2xl p-5 flex flex-col min-w-[200px]">
      <h4 className="text-center text-xs font-bold text-[#64748B] tracking-wide mb-5">
        Detail Preview
      </h4>

      <div className="space-y-4">
        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-0.5">
            Tracking ID
          </p>
          <p className="text-sm font-bold text-[#6366F1]">
            {packageInfo.packageId || "PKG001"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-0.5">
            Sender Name
          </p>
          <p className="text-sm font-bold text-[#1E293B]">
            {packageInfo.senderName || "Aung Kyaw"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-0.5">
            Receiver Name
          </p>
          <p className="text-sm font-bold text-[#1E293B]">
            {packageInfo.receiverName || "Mya Thandar"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-0.5">
            Package Type
          </p>
          <p className="text-sm font-bold text-[#1E293B]">
            {packageInfo.type || "Document"}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-0.5">
            Weight
          </p>
          <p className="text-sm font-bold text-[#1E293B]">{formattedWeight}</p>
        </div>

        <div>
          <p className="text-[10px] font-semibold text-[#94A3B8] uppercase tracking-wider mb-1.5">
            Status
          </p>
          <span className="inline-flex items-center px-3 py-0.5 text-[11px] font-bold text-[#D97706] bg-[#FFF3E5] rounded-full capitalize">
            {packageInfo.status || "Pending"}
          </span>
        </div>
      </div>
    </div>
  );
});

PreviewDetails.displayName = "PreviewDetails";
export default PreviewDetails;
