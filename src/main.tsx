import React, { Component, ErrorInfo, ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { AuthProvider } from './context/AuthContext';
import './index.css';

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<{ children: ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-b from-[#6FA3D2] to-[#8FB5DA] flex items-center justify-center p-4 font-sans text-[#0A2A43]">
          <div className="bg-white rounded-2xl border border-[#C9DCEE] shadow-xl max-w-md w-full p-8 text-center space-y-4">
            <h1 className="text-lg font-extrabold text-[#0B5CAD]">Something went wrong</h1>
            <p className="text-xs text-[#0A2A43]/80 leading-relaxed">
              An unexpected error occurred while loading the application. Please refresh the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#0B5CAD] hover:bg-[#0560B0] text-white text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AuthProvider>
      <App />
    </AuthProvider>
  </ErrorBoundary>
);
