import * as React from "react";
import { AlertTriangle, RefreshCw, Copy, Check, ExternalLink } from "lucide-react";

interface Props {
  children?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: React.ErrorInfo;
  copied: boolean;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      copied: false,
    };
  }

  public static getDerivedStateFromError(error: Error): Partial<State> {
    return {
      hasError: true,
      error,
      copied: false,
    };
  }

  public componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleCopyError = () => {
    const details = [
      `Error: ${this.state.error?.message || "Unknown error"}`,
      `Stack: ${this.state.error?.stack || "N/A"}`,
      `Component Stack: ${this.state.errorInfo?.componentStack || "N/A"}`,
    ].join("\n\n");

    navigator.clipboard.writeText(details).then(() => {
      this.setState({ copied: true });
      setTimeout(() => this.setState({ copied: false }), 2500);
    });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-luxury-canvas flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 sm:p-12 shadow-2xl border border-luxury-accent/10 animate-in zoom-in-95 duration-500">
            <div className="w-20 h-20 bg-red-50 text-red-400 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-inner">
              <AlertTriangle size={40} />
            </div>
            <h1 className="text-3xl font-display font-bold text-luxury-ink mb-4 tracking-tight">
              Something went wrong.
            </h1>
            <p className="text-luxury-umber/60 text-sm font-medium mb-8 leading-relaxed">
              The application encountered an unexpected error. No telemetry was sent. You can copy the error details below or reload the page.
            </p>

            <div className="space-y-3">
              <button
                onClick={this.handleCopyError}
                className="w-full flex items-center justify-center gap-2 bg-luxury-surface text-luxury-ink py-3.5 rounded-2xl font-bold hover:bg-luxury-accent/10 transition-all duration-300 text-xs uppercase tracking-[0.15em] border border-luxury-accent/15"
              >
                {this.state.copied ? <Check size={16} className="text-green-600" /> : <Copy size={16} />}
                <span>{this.state.copied ? "Error Details Copied" : "Copy Error Details"}</span>
              </button>

              <a
                href="https://github.com/atharva9167j/preso/issues/new"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 text-luxury-accent py-3 rounded-2xl font-bold hover:bg-luxury-accent/5 transition-all duration-300 text-xs uppercase tracking-[0.15em]"
              >
                <span>Report on GitHub</span>
                <ExternalLink size={14} />
              </a>

              <button
                onClick={() => window.location.reload()}
                className="w-full flex items-center justify-center gap-3 bg-luxury-ink text-white py-5 rounded-2xl font-bold hover:bg-luxury-accent transition-all duration-500 shadow-xl group text-xs uppercase tracking-[0.2em]"
              >
                <RefreshCw size={18} className="group-hover:rotate-180 transition-transform duration-700" />
                <span>Reload Environment</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
