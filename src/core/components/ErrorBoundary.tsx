import { Component, type ErrorInfo, type ReactNode } from 'react';
import { View } from 'react-native';
import { captureError } from '@/core/lib/error-monitoring';
import { ErrorState } from '@/shared/components/ui';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    captureError(error, { componentStack: info.componentStack });
  }

  private handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View style={{ flex: 1, justifyContent: 'center', padding: 24 }}>
          <ErrorState
            title="Something went wrong"
            message="We've recorded the issue. You can try again or restart the app."
            actionLabel="Try again"
            onAction={this.handleReset}
          />
        </View>
      );
    }

    return this.props.children;
  }
}
