import React, { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#020617] text-white">
          <div className="w-16 h-16 bg-rose-500/10 rounded-full flex items-center justify-center mb-4 border border-rose-500/20 shadow-lg shadow-rose-500/10 animate-pulse-slow">
            <AlertTriangle className="w-8 h-8 text-rose-500" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">System Critical Error</h2>
          <p className="text-slate-400 mb-6 max-w-md">
            The application encountered an unexpected state. The neural core has been notified.
          </p>
          <div className="bg-[#0f172a] p-4 rounded-xl border border-white/10 text-left w-full max-w-lg mb-6 overflow-auto max-h-32 custom-scrollbar shadow-inner">
             <code className="text-xs font-mono text-rose-300 block leading-relaxed">{this.state.error?.toString()}</code>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-500/25 transition-all transform hover:scale-105"
          >
            <RefreshCw className="w-4 h-4" /> Reboot System
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}