import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Catches errors anywhere in the component tree so the app doesn't show a blank screen
 * Shows a friendly error message and a reload button instead.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('[ErrorBoundary] Caught error:', error);
    console.error('[ErrorBoundary] Component stack:', errorInfo.componentStack);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    // Clear localStorage to reset all state
    try {
      localStorage.clear();
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="min-h-screen flex items-center justify-center p-4"
          style={{
            background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 50%, #f5d2a8 100%)',
          }}
          dir="rtl"
        >
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 text-center">
            <div className="text-6xl mb-3">🍕</div>
            <h1 className="text-2xl font-black text-slate-800 mb-2">عذراً، حدث خطأ!</h1>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              واجه التطبيق مشكلة غير متوقعة. يرجى إعادة التحميل أو إعادة تعيين البيانات.
            </p>

            {/* Error details (collapsible) */}
            <details className="bg-red-50 border border-red-200 rounded-xl p-3 text-right mb-4 text-xs">
              <summary className="font-bold text-red-700 cursor-pointer">
                🐞 تفاصيل الخطأ (للمطورين)
              </summary>
              <pre className="mt-2 overflow-auto text-[10px] text-red-800 whitespace-pre-wrap">
                {this.state.error?.message}
                {'\n\n'}
                {this.state.error?.stack?.slice(0, 500)}
              </pre>
            </details>

            <div className="flex gap-2">
              <button
                onClick={this.handleReload}
                className="flex-1 py-3 rounded-xl text-white font-bold text-sm shadow-md hover:opacity-90 active:scale-95 transition"
                style={{ background: 'linear-gradient(135deg, #7A1F2B, #5c1620)' }}
              >
                🔄 إعادة تحميل
              </button>
              <button
                onClick={this.handleReset}
                className="flex-1 py-3 rounded-xl bg-slate-100 text-slate-700 font-bold text-sm hover:bg-slate-200 active:scale-95 transition"
              >
                🧹 إعادة تعيين
              </button>
            </div>

            <p className="text-[10px] text-slate-400 mt-4">
              مطعم الوسام • إدارة الحاج عزت
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
