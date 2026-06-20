import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Toaster } from 'react-hot-toast'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: '#1B212B',
          color: '#F6F7F9',
          fontSize: '13.5px',
          borderRadius: '10px',
        },
        success: { iconTheme: { primary: '#2F7A4D', secondary: '#F6F7F9' } },
        error: { iconTheme: { primary: '#B43A3A', secondary: '#F6F7F9' } },
      }}
    />
    <App />
  </StrictMode>,
)
