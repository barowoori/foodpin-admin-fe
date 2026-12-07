import { lazy, Suspense, useEffect, type ReactElement } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router";
import "./App.css";
import { KakaoCallbackPage } from "./pages";
import { scrollToTop } from "./utils";

function ScrollToTopOnRouteChange() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    scrollToTop();
  }, [pathname, search]);

  return null;
}

const ApprovalDashboardPage = lazy(
  () => import("./pages/ApprovalDashboardPage"),
);
const TruckManagementPage = lazy(() => import("./pages/TruckManagementPage"));
const TruckFormPage = lazy(() => import("./pages/TruckFormPage"));
const EventManagementPage = lazy(() => import("./pages/EventManagementPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const UnauthorizedAccessPage = lazy(
  () => import("./pages/UnauthorizedAccessPage"),
);
const EventFormPage = lazy(() => import("./pages/EventFormPage"));

function PageFallback() {
  return (
    <div className="bg-bg-app flex min-h-dvh items-center justify-center">
      <span
        aria-label="페이지를 불러오는 중"
        className="border-brand-soft border-t-brand h-8 w-8 animate-spin rounded-full border-[3px]"
      />
    </div>
  );
}

const withSuspense = (element: ReactElement) => (
  <Suspense fallback={<PageFallback />}>{element}</Suspense>
);
function App() {
  return (
    <BrowserRouter>
      <ScrollToTopOnRouteChange />
      <Routes>
        <Route path="/" element={<KakaoCallbackPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="unauthorized" element={<UnauthorizedAccessPage />} />
        <Route
          path="business"
          element={withSuspense(<ApprovalDashboardPage />)}
        />
        <Route path="trucks" element={withSuspense(<TruckManagementPage />)} />
        <Route path="trucks/form" element={withSuspense(<TruckFormPage />)} />
        <Route
          path="trucks/form/:truckId"
          element={withSuspense(<TruckFormPage />)}
        />
        <Route path="events" element={withSuspense(<EventManagementPage />)} />
        <Route path="events/form" element={withSuspense(<EventFormPage />)} />
        <Route
          path="events/form/:eventId"
          element={withSuspense(<EventFormPage />)}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
