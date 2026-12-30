import { useEffect, useState } from 'react';

import './styles.css';

// Chromium-only event, so it is missing from TypeScript's DOM types.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }
}

const Header = () => {
  const [promptEvent, setPromptEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [appAccepted, setAppAccepted] = useState(false);

  const isAppInstalled = appAccepted || window.matchMedia('(display-mode: standalone)').matches;

  useEffect(() => {
    const keepPrompt = (e: BeforeInstallPromptEvent) => {
      e.preventDefault();
      setPromptEvent(e);
    };
    window.addEventListener('beforeinstallprompt', keepPrompt);
    return () => window.removeEventListener('beforeinstallprompt', keepPrompt);
  }, []);

  const installApp = async () => {
    if (!promptEvent) return;

    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') setAppAccepted(true);
  };

  return (
    <header className="header">
      <p className="header__name">QuizApp</p>
      {promptEvent && !isAppInstalled && (
        <button type="button" className="button" onClick={installApp}>Instalează aplicația</button>
      )}
    </header>
  );
};

export default Header;
