import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { I18nCurrencyProvider } from './context/I18nCurrencyContext';
import { AuthProvider } from './context/AuthContext';
import { App } from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <I18nCurrencyProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </I18nCurrencyProvider>
    </BrowserRouter>
  </React.StrictMode>
);
