import { Component } from 'react';
import { CameraOff } from 'lucide-react';
import './CameraErrorBoundary.css';

/**
 * CameraErrorBoundary
 * Catches unexpected errors from the camera feature so one bad frame
 * or browser quirk doesn't crash the whole app — shows a friendly
 * fallback with a retry button instead.
 */
class CameraErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('Camera feature error:', error, info);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="camera-error-fallback">
          <CameraOff size={32} strokeWidth={1.5} />
          <p>Something went wrong with the camera.</p>
          <button onClick={this.handleRetry}>Try Again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default CameraErrorBoundary;