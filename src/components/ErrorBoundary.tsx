import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Empty, Button } from 'antd';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(_error: Error): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error Boundary caught error:', error, errorInfo);
  }

  handleRetry = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className='min-h-screen flex flex-col items-center justify-center bg-gray-50'>
          <Empty
            description={
              <div className='text-center'>
                <p className='text-lg text-gray-500 mb-4'>页面出现错误</p>
                <p className='text-sm text-gray-400'>请点击下方按钮重新加载</p>
              </div>
            }
          />
          <Button type='primary' onClick={this.handleRetry} className='mt-4'>
            重新加载
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
