import React from 'react';
import { render } from '@testing-library/react-native';
import LoadingSpinner from '../../components/LoadingSpinner';

describe('LoadingSpinner', () => {
  it('renders correctly', () => {
    const { getByTestId } = render(<LoadingSpinner />);
    expect(getByTestId('loading-spinner')).toBeTruthy();
  });

  it('shows loading indicator', () => {
    const { getByTestId } = render(<LoadingSpinner />);
    const spinner = getByTestId('loading-spinner');
    expect(spinner).toBeTruthy();
  });
});
