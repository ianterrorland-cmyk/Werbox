import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import AdminPage from './AdminPage.jsx'
import VendorPanel from './VendorPanel.jsx'
import VendorOnboarding from './VendorOnboarding.jsx'
import './style.css'

const currentPath = window.location.pathname.replace(/\/+$/, '') || '/'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {currentPath === '/admin' ? (
      <AdminPage />
    ) : currentPath === '/vendedores/alta' ? (
      <VendorOnboarding />
    ) : currentPath === '/vendedores' ? (
      <VendorPanel />
    ) : (
      <App />
    )}
  </React.StrictMode>
)
