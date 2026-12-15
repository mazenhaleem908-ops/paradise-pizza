import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import '@fontsource-variable/alexandria';
import '@fontsource-variable/readex-pro';
import './index.css';
import {loadPriceOverrides} from './data/priceOverrides';

// Fetch the owner's latest prices first (max ~2.5s), then render. Falls back to built-in prices.
loadPriceOverrides().finally(() => {
  createRoot(document.getElementById('root')!).render(<App />);
});
