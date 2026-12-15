import { Component } from 'react'

// Keeps one broken feature (WebGL, audio, canvas) from taking the whole page down.
export default class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) {
    console.error('Caught by ErrorBoundary:', error)
    this.props.onError?.(error)
  }
  render() { return this.state.failed ? (this.props.fallback ?? null) : this.props.children }
}
