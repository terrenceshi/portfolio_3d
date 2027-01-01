import { Component } from 'react';

// Shows nothing in place of its children if they crash, so the rest of the page keeps working
class ErrorBoundary extends Component {
    state = {failed: false};

    static getDerivedStateFromError() {
        return {failed: true};
    }

    componentDidCatch(error) {
        this.props.onError?.(error);
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}

export default ErrorBoundary;
