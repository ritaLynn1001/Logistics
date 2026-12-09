import React from "react";
import { ArrowLeft, FileText, QrCode } from "lucide-react";
import PackageTypeDropdown from "./PackageTypeDropdown";

const PackageForm = React.memo(
  ({
    packageInfo,
    packageTypes,
    onChange,
    onSelectType,
    onReset,
    onSubmit,
  }) => {
    return (
      <div className="w-full max-w-[480px] bg-white rounded-2xl p-6 sm:p-7 shadow-[0_2px_12px_rgba(0,0,0,0.02)] border border-slate-100/80">
        {/* Header */}
        <div className="flex items-center gap-3.5 mb-6">
          <button
            type="button"
            onClick={onReset}
            className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#F4F6FC] hover:bg-[#EBEEF7] text-[#556987] transition-colors"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <h3 className="text-base font-bold text-[#1E293B]">
            Package - Create
          </h3>
        </div>

        <form onSubmit={onSubmit} className="flex flex-col gap-4">
          {/* Sender Name */}
          <div className="w-full">
            <label
              className="block mb-1.5 text-xs font-semibold text-[#334155]"
              htmlFor="senderName"
            >
              Sender Name
            </label>
            <input
              id="senderName"
              type="text"
              name="senderName"
              value={packageInfo.senderName}
              onChange={onChange}
              placeholder="Enter sender name"
              required
              className="w-full bg-white px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all"
            />
          </div>

          {/* Receiver Name */}
          <div className="w-full">
            <label
              className="block mb-1.5 text-xs font-semibold text-[#334155]"
              htmlFor="receiverName"
            >
              Receiver Name
            </label>
            <input
              id="receiverName"
              type="text"
              name="receiverName"
              value={packageInfo.receiverName}
              onChange={onChange}
              placeholder="Enter receiver name"
              required
              className="w-full bg-white px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all"
            />
          </div>

          {/* Package Type */}
          <div className="w-full">
            <label
              className="block mb-1.5 text-xs font-semibold text-[#334155]"
              htmlFor="type"
            >
              Package Type
            </label>
            <PackageTypeDropdown
              value={packageInfo.type}
              options={packageTypes}
              onSelect={onSelectType}
            />
          </div>

          {/* Weight */}
          <div className="w-full">
            <label
              className="block mb-1.5 text-xs font-semibold text-[#334155]"
              htmlFor="weight"
            >
              Weight (kg)
            </label>
            <input
              id="weight"
              type="number"
              step="0.01"
              min="0"
              name="weight"
              value={packageInfo.weight}
              onChange={onChange}
              placeholder="Enter weight (e.g. 0.50)"
              required
              className="w-full bg-white px-3.5 py-2.5 rounded-lg border border-[#E2E8F0] text-sm text-[#334155] placeholder-[#94A3B8] focus:outline-none focus:border-[#6366F1] focus:ring-1 focus:ring-[#6366F1] transition-all"
            />
          </div>

          {/* Quick Access Info Cards */}
          <div className="grid grid-cols-2 gap-3 mt-1.5">
            <div className="flex items-center gap-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0]/60 rounded-xl">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B]">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#1E293B]">Detail</p>
                <p className="text-[10px] text-[#94A3B8]">
                  View package details
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-[#F8FAFC] border border-[#E2E8F0]/60 rounded-xl">
              <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] text-[#6366F1]">
                <QrCode className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#6366F1]">QR</p>
                <p className="text-[10px] text-[#94A3B8]">
                  Show QR code & status
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-4 flex justify-end items-center gap-2.5">
            <button
              type="button"
              onClick={onReset}
              className="px-5 py-2.5 rounded-xl text-xs font-semibold text-[#64748B] border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:text-[#334155] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-[#6366F1] hover:bg-[#4F46E5] text-white shadow-sm transition-colors"
            >
              Create Package
            </button>
          </div>
        </form>
      </div>
    );
  },
);

PackageForm.displayName = "PackageForm";
export default PackageForm;
