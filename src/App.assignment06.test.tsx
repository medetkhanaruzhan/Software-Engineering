// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import App from '@/App';

afterEach(cleanup);

describe('Assignment 06 approved UI regressions', () => {
  it('R01 reports an invalid reference clock through the real check button', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.change(screen.getByLabelText('Current time (min since midnight)'), { target: { value: '-1' } });
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));
    expect(screen.getByText('Times must be between 0 and 1440 minutes.')).toBeTruthy();
    expect(screen.queryByText('Available')).toBeNull();
  });

  it('R02 shows the end-of-day endpoint consistently in hint and explanation', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Study Room A-204/ }));
    fireEvent.change(screen.getByLabelText('Start time (min since midnight)'), { target: { value: '1439' } });
    fireEvent.change(screen.getByLabelText('End time (min since midnight)'), { target: { value: '1440' } });
    expect(screen.getByText('24:00')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Check Availability' }));
    fireEvent.click(screen.getByRole('button', { name: 'Explain Availability' }));
    expect((await screen.findByTestId('ai-explanation-section')).textContent).toContain('23:59 to 24:00');
  });
});
