// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';

afterEach(cleanup);

describe('Task #05 UI Regression Tests', () => {
  it('clearing a time input field does not display "NaN:NaN" in the hint span', () => {
    render(<App />);
    const startInput = screen.getByLabelText('Start time (min since midnight)');
    fireEvent.change(startInput, { target: { value: '' } });

    // The hint text must not contain "NaN:NaN"
    expect(screen.queryByText(/NaN:NaN/)).toBeNull();
  });
});
