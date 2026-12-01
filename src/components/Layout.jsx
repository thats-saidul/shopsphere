import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import PageLoader from "./PageLoader";
import ErrorBoundary from "./ErrorBoundary";

function Layout() {
  const { pathname } = useLocation();

  // Remembers whether the sidebar is open on mobile
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* md:ml-64 → on large screens leave 256px on the left for the sidebar */}
      <div className="md:ml-64">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />

        <main className="p-4 md:p-6">
          {/* key: after an error, going to another page starts fresh */}
          <ErrorBoundary key={pathname}>
            {/* Shown while a page's code is downloading */}
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

export default Layout;