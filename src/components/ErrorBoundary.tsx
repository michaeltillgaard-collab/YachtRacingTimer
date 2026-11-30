import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'Unexpected error',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-dvh flex-col items-center justify-center bg-black px-6 text-center text-neutral-100">
          <div className="max-w-md rounded-2xl border border-neutral-800 bg-[#0b0f10] p-6">
            <h1 className="m-0 text-lg font-bold text-[#ff5a47]">Something went wrong</h1>
            <p className="mt-2 mb-4 text-xs text-neutral-400">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="min-h-[42px] rounded-xl bg-[#22c55e] px-5 text-sm font-bold text-black"
            >
              Reload
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
