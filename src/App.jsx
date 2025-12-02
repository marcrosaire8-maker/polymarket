import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import LandingPage from './LandingPage'
import Login from './Login'
import Dashboard from './Dashboard'
import ClientSpace from './ClientSpace'
import Settings from './Settings' // <--- IMPORT ICI

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/client" element={<ClientSpace />} />
        <Route path="/settings" element={<Settings />} /> {/* <--- ROUTE ICI */}
      </Routes>
    </Router>
  )
}

export default App
