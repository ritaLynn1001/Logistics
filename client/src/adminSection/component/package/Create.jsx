import React, { useState, useCallback } from "react";
import PackageForm from "./components/PackageForm";
import Preview from "./components/Preview";

const INITIAL_PACKAGE_INFO = {
  packageId: "",
  senderName: "",
  receiverName: "",
  type: "",
  weight: "",
  city: "",
  status: "pending",
};

const PACKAGE_TYPES = [
  "Document",
  "Parcel",
  "Fragile",
  "Electronics",
  "Food",
  "Other",
];

const Create = () => {
  const [packageInfo, setPackageInfo] = useState(INITIAL_PACKAGE_INFO);
  const [submittedPackage, setSubmittedPackage] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  // useCallback prevents re-creating handlers across renders
  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setPackageInfo((prev) => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  const handleSelectType = useCallback((selectedType) => {
    setPackageInfo((prev) => ({
      ...prev,
      type: selectedType,
    }));
  }, []);

  const resetData = useCallback(() => {
    setPackageInfo(INITIAL_PACKAGE_INFO);
    setSubmittedPackage(null);
    setShowPreview(false);
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();

      // Generate package tracking ID on submission
      const generatedId = `PKG${Math.floor(1000 + Math.random() * 9000)}`;
      const finalData = {
        ...packageInfo,
        packageId: generatedId,
        status: "Pending",
      };

      setSubmittedPackage(finalData);
      setShowPreview(true);
    },
    [packageInfo],
  );

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-6 md:p-8 flex items-start justify-center">
      <div className="w-full max-w-5xl flex flex-col lg:flex-row items-start justify-center gap-6">
        {/* Form Column */}
        <div className="w-full lg:w-1/2 max-w-[480px]">
          <PackageForm
            packageInfo={packageInfo}
            packageTypes={PACKAGE_TYPES}
            onChange={handleChange}
            onSelectType={handleSelectType}
            onReset={resetData}
            onSubmit={handleSubmit}
          />
        </div>

        {/* Conditional Preview Column */}
        {showPreview && submittedPackage && (
          <div className="w-full lg:w-1/2 max-w-[480px] animate-fade-in">
            <Preview packageInfo={submittedPackage} />
          </div>
        )}
      </div>
    </div>
  );
};

export default Create;
