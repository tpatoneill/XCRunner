import React from 'react';
import ReactDOM from 'react-dom/client';

// Wrap everything in try/catch so import errors are visible
async function boot() {
  try {
    const { BrowserRouter } = await import('react-router-dom');
    const { default: App } = await import('./App');
    await import('./index.css');

    ReactDOM.createRoot(document.getElementById('root')).render(
      <React.StrictMode>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </React.StrictMode>,
    );
  } catch (err) {
    document.getElementById('root').innerHTML =
      `<div style="padding:40px;font-family:monospace">
        <h2 style="color:red">Boot Error</h2>
        <pre style="white-space:pre-wrap">${err.message}</pre>
        <pre style="white-space:pre-wrap;font-size:12px;color:#666">${err.stack}</pre>
      </div>`;
    console.error(err);
  }
}

boot();
