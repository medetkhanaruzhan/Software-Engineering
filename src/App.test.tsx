// @vitest-environment jsdom
import { afterEach, describe, it, expect } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import App from '@/App';

afterEach(() => {
  cleanup();
});

const roomButton = (name: RegExp) => screen.getByRole('button', { name });
const checkButton = () => screen.getByRole('button', { name: 'Check Availability' });

const setNumber = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

const toggleEquipment = (item: string) => {
  fireEvent.click(screen.getByLabelText(item));
};

describe('App — F4 no matching rooms', () => {
  it('shows the exact message and no room list when 15 attendees are entered', () => {
    render(<App />);
    setNumber('Number of attendees', '15');

    expect(screen.getByText('No rooms match your requirements.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Study Room/ })).toBeNull();
    expect(screen.getByText('0 rooms found')).toBeTruthy();
  });

  it('shows the message when an equipment requirement leaves no rooms', () => {
    render(<App />);
    setNumber('Number of attendees', '12');
    toggleEquipment('Projector');

    expect(screen.getByText('No rooms match your requirements.')).toBeTruthy();
  });
});

describe('App — F3 blocked rooms', () => {
  it('a blocked room returns unavailable with the blocked reason', () => {
    render(<App />);
    fireEvent.click(roomButton(/Study Room D-102/));
    fireEvent.click(checkButton());

    expect(screen.getByText('Unavailable')).toBeTruthy();
    expect(screen.getByText('Room is blocked.')).toBeTruthy();
  });

  it('an unblocked room with a free slot returns available', () => {
    render(<App />);
    setNumber('Start time (min since midnight)', '720');
    setNumber('End time (min since midnight)', '780');
    fireEvent.click(roomButton(/Study Room A-204/));
    fireEvent.click(checkButton());

    expect(screen.getByText('Available')).toBeTruthy();
  });
});

describe('App — F5 room switching', () => {
  it('changing the selected room clears the previous result and the next check uses the new room\'s bookings', () => {
    render(<App />);
    setNumber('Start time (min since midnight)', '600');
    setNumber('End time (min since midnight)', '660');

    fireEvent.click(roomButton(/Study Room A-204/));
    fireEvent.click(checkButton());
    expect(screen.getByText('Unavailable')).toBeTruthy();
    expect(screen.getByText('Requested time overlaps an existing booking.')).toBeTruthy();

    fireEvent.click(roomButton(/Study Room B-105/));
    expect(screen.queryByText('Unavailable')).toBeNull();
    expect(screen.queryByText('Available')).toBeNull();

    fireEvent.click(checkButton());
    expect(screen.getByText('Available')).toBeTruthy();
  });

  it('selecting a room marks it as pressed in the list', () => {
    render(<App />);
    const button = roomButton(/Study Room C-301/);
    fireEvent.click(button);

    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(within(screen.getByRole('list')).getAllByRole('button')).toHaveLength(4);
  });

  it('clears the selection when a filter change removes the selected room', () => {
    render(<App />);
    fireEvent.click(roomButton(/Study Room A-204/));
    expect(screen.getByText('Selected room: Study Room A-204')).toBeTruthy();

    toggleEquipment('Computers');

    expect(screen.queryByRole('button', { name: /Study Room A-204/ })).toBeNull();
    expect(screen.getByText('Select a room above to check its availability.')).toBeTruthy();
    expect((checkButton() as HTMLButtonElement).disabled).toBe(true);
  });
});

describe('App — R1 time input validation', () => {
  it('a blank start time shows a blank-field message instead of a misleading time-order message', () => {
    render(<App />);
    fireEvent.click(roomButton(/Study Room B-105/));
    setNumber('Start time (min since midnight)', '');
    fireEvent.click(checkButton());

    expect(screen.getByText('Enter a value for every time field.')).toBeTruthy();
    expect(screen.queryByText('Start time must be after the current time.')).toBeNull();
  });

  it('a negative start time (-50) shows the range message', () => {
    render(<App />);
    fireEvent.click(roomButton(/Study Room B-105/));
    setNumber('Start time (min since midnight)', '-50');
    fireEvent.click(checkButton());

    expect(screen.getByText('Times must be between 0 and 1440 minutes.')).toBeTruthy();
  });

  it('an end time of 1500 shows the range message', () => {
    render(<App />);
    fireEvent.click(roomButton(/Study Room B-105/));
    setNumber('End time (min since midnight)', '1500');
    fireEvent.click(checkButton());

    expect(screen.getByText('Times must be between 0 and 1440 minutes.')).toBeTruthy();
  });
});
