import React from 'react';
import { render } from '@testing-library/react-native';
import ErrorToast from '../../components/ErrorToast';

describe('ErrorToast', () => {
  const mockOnDismiss = jest.fn();

  beforeEach(() => {
    mockOnDismiss.mockClear();
  });

  it('renders error message', () => {
    const errorMessage = 'Test error message';
    const { getByText } = render(
      <ErrorToast message={errorMessage} onDismiss={mockOnDismiss} />
    );
    expect(getByText(errorMessage)).toBeTruthy();
  });

  it('does not render when no message', () => {
    const { queryByTestId } = render(
      <ErrorToast message={null} onDismiss={mockOnDismiss} />
    );
    expect(queryByTestId('error-toast')).toBeNull();
  });

  it('renders with testID when message exists', () => {
    const { getByTestId } = render(
      <ErrorToast message="Test error" onDismiss={mockOnDismiss} />
    );
    expect(getByTestId('error-toast')).toBeTruthy();
  });
});