import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import App from './App.jsx';
import { store } from './store/index.js';
import './styles/global.css';
import { initModernFormAndDialogHelpers } from './utils/formAriaSync.js';

initModernFormAndDialogHelpers();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>
);
