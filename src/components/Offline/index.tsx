import { useEffect } from 'react';

const Offline = () => {
  useEffect(() => {
    const reload = () => window.location.reload();
    window.addEventListener('online', reload);
    return () => window.removeEventListener('online', reload);
  }, []);

  return (
    <div className="page">
      <h1>Nu ai conexiune la internet</h1>
      <p>Pagina se reîncarcă singură când revine conexiunea.</p>
    </div>
  );
};

export default Offline;
