import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import AdminDashboard from './pages/dashboard/AdminDashboard'
import TruckManagementPage from './pages/dashboard/TruckManagementPage'
import './App.css'

function App() {
  return (
    <Router>
      <div className="app">
        <Routes>
          <Route path="/trucks/manage" element={<TruckManagementPage />} />
          <Route path="/" element={<AdminDashboard />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App 