import { Component } from "react";
import type { ReactNode } from "react";

interface PreviewErrorBoundaryProps {
  children: ReactNode;
  fallback: ReactNode;
}

class PreviewErrorBoundary extends Component<PreviewErrorBoundaryProps> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    const { children, fallback } = this.props;
    const { hasError } = this.state;
    return hasError ? fallback : children;
  }
}

export default PreviewErrorBoundary;
