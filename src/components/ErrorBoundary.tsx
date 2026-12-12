import React from 'react';

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F6F7F9] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-slate-200 rounded-xl p-8 text-center">
            <h2 className="text-xl font-bold text-slate-900 mb-3">
              حدث خطأ أثناء معالجة البيانات
            </h2>
            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              يرجى إعادة تحميل الصفحة أو التحقق من صلاحيات الاتصال بقاعدة البيانات.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 bg-[#A4373A] text-white text-sm font-medium rounded-lg hover:bg-[#8E2D30] transition-colors"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
