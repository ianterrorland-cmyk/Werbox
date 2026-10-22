import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import AdminPage from './AdminPage.jsx'
import './style.css'

const isAdminPath = window.location.pathname.replace(/\/+$/, '') === '/admin'

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {isAdminPath ? <AdminPage /> : <App />}
  </React.StrictMode>
)
