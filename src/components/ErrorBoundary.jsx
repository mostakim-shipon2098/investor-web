import { Component } from 'react';
import { Button } from './ui/button';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  handleReset = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith('aqi_demo_db'))
        .forEach((k) => localStorage.removeItem(k));
    } catch (e) {
      /* ignore */
    }
    window.location.reload();
  };

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
          <div className="max-w-lg w-full bg-white rounded-lg shadow-lg p-6 space-y-4">
            <h1 className="text-xl font-bold text-danger-600">কিছু একটা সমস্যা হয়েছে</h1>
            <p className="text-gray-600 text-sm">
              An unexpected error occurred. Try resetting the demo data below — if the problem
              persists, please share the error details with support.
            </p>
            <pre className="bg-gray-100 rounded p-3 text-xs overflow-auto max-h-40 whitespace-pre-wrap">
              {this.state.error?.message || String(this.state.error)}
            </pre>
            <div className="flex gap-2">
              <Button onClick={() => window.location.reload()}>Reload Page</Button>
              <Button variant="outline" onClick={this.handleReset}>
                Reset Demo Data
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
