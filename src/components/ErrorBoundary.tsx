import { Component, type ErrorInfo, type ReactNode } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Keep runtime error handling calm and private without exposing technical traces
  }

  private handleReload = () => {
    this.setState({ hasError: false });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      const htmlLang = typeof document !== 'undefined' ? document.documentElement.lang : 'en';
      const copy =
        htmlLang === 'bn'
          ? {
              title: 'কিছু একটা সাময়িকভাবে থেমে গেছে',
              body: 'আপনার সংরক্ষিত অগ্রগতি ও ভাবনা এই ডিভাইসেই নিরাপদ আছে। শান্তভাবে চালিয়ে যেতে অনুগ্রহ করে পৃষ্ঠাটি রিফ্রেশ করুন।',
              btn: 'পৃষ্ঠা রিফ্রেশ করুন',
            }
          : htmlLang === 'hi'
            ? {
                title: 'कुछ अस्थायी रूप से रुक गया है',
                body: 'आपकी सहेजी गई प्रगति और चिंतन इसी डिवाइस पर सुरक्षित हैं। शांतिपूर्वक जारी रखने के लिए कृपया पृष्ठ रीफ़्रेश करें।',
                btn: 'पृष्ठ रीफ़्रेश करें',
              }
            : {
                title: 'Something paused unexpectedly',
                body: 'Your saved progress and reflections remain safe on this device. Please refresh to continue calmly.',
                btn: 'Refresh page',
              };
      return (
        <div
          role="alert"
          className="min-h-screen flex items-center justify-center bg-[#070B14] text-slate-100 px-6 py-12"
        >
          <div className="max-w-md w-full rounded-2xl border border-[#F5C563]/30 bg-[#0D1433]/90 p-7 text-center space-y-5 shadow-2xl">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F5C563]/15 border border-[#F5C563]/40 flex items-center justify-center text-[#F5C563]">
              <ShieldAlert className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h1 className="font-serif-display text-2xl font-semibold text-white">
                {copy.title}
              </h1>
              <p className="text-sm leading-relaxed text-slate-300">
                {copy.body}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-full bg-[#F5C563] text-[#1A1304] text-sm font-semibold hover:bg-[#F9D985] cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              {copy.btn}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
