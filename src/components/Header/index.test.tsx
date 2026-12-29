import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import Header from './index';

const offerInstall = (outcome: 'accepted' | 'dismissed') => {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), {
    prompt: vi.fn().mockResolvedValue(undefined),
    userChoice: Promise.resolve({ outcome })
  });
  act(() => void window.dispatchEvent(event));
  return event;
};
const installButton = () => screen.queryByRole('button', { name: 'Install App' });

describe('Header', () => {
  it('shows the app name without an install button by default', () => {
    render(<Header />);
    expect(screen.getByRole('heading', { name: 'QuizApp' })).toBeInTheDocument();
    expect(installButton()).not.toBeInTheDocument();
  });

  it('offers to install when the browser allows it, and hides the button once accepted', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    render(<Header />);
    const event = offerInstall('accepted');
    expect(event.defaultPrevented).toBe(true);

    fireEvent.click(installButton()!);
    expect(event.prompt).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(installButton()).not.toBeInTheDocument());
  });

  it('keeps the install button when the user dismisses the prompt', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    render(<Header />);
    offerInstall('dismissed');

    fireEvent.click(installButton()!);
    await waitFor(() => expect(log).toHaveBeenCalledWith('User dismissed the A2HS prompt'));
    expect(installButton()).toBeInTheDocument();
  });

  it('does not offer to install when already running as an installed app', () => {
    vi.mocked(window.matchMedia).mockReturnValue({ matches: true } as MediaQueryList);
    render(<Header />);
    offerInstall('accepted');
    expect(installButton()).not.toBeInTheDocument();
  });
});
