import { render, screen } from '@testing-library/react';
import { LoadingSpinner, LoadingState, PageLoading, InlineLoading } from '../LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('h-6', 'w-6', 'border-blue-600');
  });

  it('applies correct size classes', () => {
    render(<LoadingSpinner size="lg" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('h-8', 'w-8');
  });

  it('applies correct color classes', () => {
    render(<LoadingSpinner color="gray" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('border-gray-600');
  });

  it('applies custom className', () => {
    render(<LoadingSpinner className="custom-class" />);
    
    const spinner = screen.getByRole('status');
    expect(spinner).toHaveClass('custom-class');
  });
});

describe('LoadingState', () => {
  it('renders with default message', () => {
    render(<LoadingState />);
    
    expect(screen.getAllByText('Loading...')).toHaveLength(2); // One in spinner sr-only, one in message
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<LoadingState message="Custom loading message" />);
    
    expect(screen.getByText('Custom loading message')).toBeInTheDocument();
  });
});

describe('PageLoading', () => {
  it('renders with default message', () => {
    render(<PageLoading />);
    
    expect(screen.getByText('Loading page...')).toBeInTheDocument();
  });

  it('renders with custom message', () => {
    render(<PageLoading message="Loading custom page" />);
    
    expect(screen.getByText('Loading custom page')).toBeInTheDocument();
  });
});

describe('InlineLoading', () => {
  it('renders spinner without visible message', () => {
    render(<InlineLoading />);
    
    expect(screen.getByRole('status')).toBeInTheDocument();
    // The sr-only text "Loading..." is still present but not visible
    expect(screen.getByText('Loading...')).toHaveClass('sr-only');
  });

  it('renders spinner with message', () => {
    render(<InlineLoading message="Processing..." />);
    
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Processing...')).toBeInTheDocument();
  });
});