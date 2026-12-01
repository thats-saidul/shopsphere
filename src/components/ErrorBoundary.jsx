import { Component } from "react";

// Catches errors thrown while rendering the pages inside it
// (a crashing page, or a page file that failed to download)
class ErrorBoundary extends Component {
  state = { hasError: false };

  // React calls this when a child throws; the returned object updates the state
  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("A page crashed:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="bg-white rounded-xl border border-line p-10 text-center">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="mt-1 text-sm text-muted">
            This page could not be loaded. Check your connection and try again.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 bg-primary hover:bg-primary-dark text-dark font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Reload page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;