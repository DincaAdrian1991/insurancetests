import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import Offline from './index';

describe('Offline', () => {
  afterEach(() => void vi.unstubAllGlobals());

  it('tells the user there is no connection', () => {
    render(<Offline />);
    expect(screen.getByRole('heading', { name: 'Nu ai conexiune la internet' })).toBeInTheDocument();
    expect(screen.getByText(/se reîncarcă singură/)).toBeInTheDocument();
  });

  it('reloads the page only once the connection is back', () => {
    const reload = vi.fn();
    const listeners: Record<string, () => void> = {};
    // jsdom does not allow replacing location.reload, so swap in a minimal window for the render.
    const addEventListener = vi.spyOn(window, 'addEventListener').mockImplementation((type, listener) => {
      listeners[type] = listener as () => void;
    });
    render(<Offline />);
    addEventListener.mockRestore();
    expect(listeners.online).toBeTypeOf('function');

    vi.stubGlobal('window', { location: { reload } });
    expect(reload).not.toHaveBeenCalled();
    listeners.online();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
