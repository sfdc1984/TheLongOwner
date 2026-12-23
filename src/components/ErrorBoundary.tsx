import { Component, type ErrorInfo, type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Application render error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#07090d] text-[#eef2f7] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl border border-[#e4b04a]/30 bg-[#11161f] p-6 text-center space-y-4">
            <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#e4b04a]">
              TheLongOwner
            </div>
            <h1 className="font-serif text-2xl font-semibold text-white">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#9eaab6] leading-relaxed">
              A 3D scene or media view ran into a rendering issue. Reloading usually clears it right away.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#e4b04a] text-[#07090d] text-xs font-bold hover:bg-[#f2c464] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
