import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store/store';
import { authApi } from './services/api/authApi2';
import App from './App';
import './index.css';

// Initialize any required API services
store.dispatch(authApi.endpoints.getCurrentUser.initiate());

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
