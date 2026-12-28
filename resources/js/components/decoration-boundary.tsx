import { Component } from 'react';
import type { ReactNode } from 'react';

/**
 * Hides a decorative part that fails, such as a 3D background whose lighting
 * file cannot be downloaded or a browser without WebGL. Without this, React
 * removes the whole page, including the login form.
 */
export default class DecorationBoundary extends Component<
    { children: ReactNode },
    { failed: boolean }
> {
    state = { failed: false };

    static getDerivedStateFromError() {
        return { failed: true };
    }

    render() {
        return this.state.failed ? null : this.props.children;
    }
}
