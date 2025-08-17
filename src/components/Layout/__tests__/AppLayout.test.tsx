import { render, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { AppLayout } from '../AppLayout';

// Mock the child components
vi.mock('../Header', () => ({
  Header: ({ currentView }: { currentView: string }) => (
    <div data-testid="header">Header - {currentView}</div>
  ),
}));

vi.mock('../Navigation', () => ({
  Navigation: ({ currentView }: { currentView: string }) => (
    <div data-testid="navigation">Navigation - {currentView}</div>
  ),
}));

vi.mock('../../UI/LoadingSpinner', () => ({
  LoadingSpinner: () => <div data-testid="loading-spinner">Loading...</div>,
}));

vi.mock('../../UI/ErrorBoundary', () => ({
  ErrorBoundary: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="error-boundary">{children}</div>
  ),
}));

describe('AppLayout', () => {
  it('renders children correctly', () => {
    render(
      <AppLayout>
        <div>Test Content</div>
      </AppLayout>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('renders header and navigation with correct current view', () => {
    render(
      <AppLayout currentView="collection">
        <div>Test Content</div>
      </AppLayout>
    );

    expect(screen.getByTestId('header')).toHaveTextContent('Header - collection');
    expect(screen.getByTestId('navigation')).toHaveTextContent('Navigation - collection');
  });

  it('shows loading spinner when isLoading is true', () => {
    render(
      <AppLayout isLoading={true}>
        <div>Test Content</div>
      </AppLayout>
    );

    expect(screen.getByTestId('loading-spinner')).toBeInTheDocument();
    expect(screen.queryByText('Test Content')).not.toBeInTheDocument();
  });

  it('wraps content in error boundary', () => {
    render(
      <AppLayout>
        <div>Test Content</div>
      </AppLayout>
    );

    expect(screen.getByTestId('error-boundary')).toBeInTheDocument();
  });

  it('defaults to home view when no currentView is provided', () => {
    render(
      <AppLayout>
        <div>Test Content</div>
      </AppLayout>
    );

    expect(screen.getByTestId('header')).toHaveTextContent('Header - home');
  });
});