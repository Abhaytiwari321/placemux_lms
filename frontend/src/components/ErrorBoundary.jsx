import { Component } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "400px",
            padding: "2rem",
            backgroundColor: "var(--bg-secondary)",
            borderRadius: "var(--radius-lg)",
            textAlign: "center",
          }}
        >
          <div>
            <div style={{ marginBottom: "1rem", color: "#ef4444" }}>
              <AlertCircle size={48} style={{ margin: "0 auto" }} />
            </div>
            <h2 style={{ color: "var(--text-main)", marginBottom: "0.5rem" }}>
              Something went wrong
            </h2>
            <p
              style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}
            >
              {this.state.error?.message || "An unexpected error occurred"}
            </p>
            <button
              onClick={this.resetError}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.75rem 1.5rem",
                backgroundColor: "var(--primary)",
                color: "white",
                border: "none",
                borderRadius: "var(--radius-md)",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "600",
                transition: "background-color 0.2s",
              }}
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
