import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { UserDataProvider } from './context/UserDataContext';
import { WarpProvider } from './context/WarpContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <UserDataProvider>
        <WarpProvider>
          <App />
        </WarpProvider>
      </UserDataProvider>
    </BrowserRouter>
  </StrictMode>,
);
