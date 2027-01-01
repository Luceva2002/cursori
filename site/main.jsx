import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '../dist/cursors.css';
import './shadcn.css';
import './site.css';
import { App } from './App.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
