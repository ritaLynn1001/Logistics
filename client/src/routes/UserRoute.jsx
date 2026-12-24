import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import UserPreview from "../Layouts/UserPreview";

// Code-split each page for faster initial load
const PendingPackages = lazy(() => import("../pages/user/PendingPackages"));
const DeliveredPackages = lazy(() => import("../pages/user/DeliveredPackages"));
const ReceivedPackages = lazy(() => import("../pages/user/ReceivedPackages"));
const PackageHistory = lazy(() => import("../pages/user/PackageHistory"));
const UserProfile = lazy(() => import("../pages/user/UserProfile"));

function PageLoader() {
  return (
    <div className="flex h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
    </div>
  );
}

export default function UserRoute() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Parent Layout Route */}
        <Route element={<UserPreview />}>
          {/* Default redirect when visiting /user */}
          <Route index element={<Navigate to="processing/pending" replace />} />

          {/* Processing Nested Tabs */}
          <Route path="processing">
            <Route index element={<Navigate to="pending" replace />} />
            <Route path="pending" element={<PendingPackages />} />
            <Route path="delivered" element={<DeliveredPackages />} />
            <Route path="received" element={<ReceivedPackages />} />
          </Route>

          {/* Other Dashboard Tabs */}
          <Route path="history" element={<PackageHistory />} />
          <Route path="profile" element={<UserProfile />} />

          {/* Fallback for unknown /user/* paths */}
          <Route
            path="*"
            element={<Navigate to="processing/pending" replace />}
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
