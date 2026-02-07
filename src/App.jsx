import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import HeroScene from './components/HeroScene';
import AuthModal from './components/AuthModal';
import RiderHome from './components/RiderHome'; 
import AdminHome from './components/AdminHome';
import DriverHome from './components/DriverHome'; // 1. NECESSARY: DriverHome ko import kiya
import './App.css';

function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const isAuthenticated = !!localStorage.getItem("token");

  return (
    <Router>
      <div className="uber-root">
        <Routes>
          {/* 1. WELCOME PAGE ROUTE */}
          <Route path="/" element={
            <>
              <header className="uber-nav">
                <div className="main-container nav-flex">
                  <div className="brand-logo">ECORIDE <span className="logo-3d">3D</span></div>
                  <nav className="menu-links">
                    <a href="#ride">Ride</a>
                    <a href="#drive">Drive</a>
                    <a href="#business">Business</a>
                    <a href="#about">About</a>
                  </nav>
                  <div className="nav-right">
                    <button className="auth-btn-text" onClick={() => setIsAuthOpen(true)}>Log in</button>
                    <button className="auth-btn-solid" onClick={() => setIsAuthOpen(true)}>Sign up</button>
                  </div>
                </div>
              </header>

              <main className="main-viewport">
                <section className="hero-section">
                  <div className="main-container grid-2-col">
                    <div className="hero-text-content">
                      <h1 className="display-headline">Go anywhere with EcoRide 3D</h1>
                      <p className="hero-subline">Sustainable, smart, and silent commuting for a greener tomorrow.</p>
                      <div className="hero-features">
                        <div className="feat-item">⚡ <span>100% Electric</span></div>
                        <div className="feat-item">🌱 <span>Zero Emission</span></div>
                        <div className="feat-item">📍 <span>Live Tracking</span></div>
                      </div>
                      <div className="offer-tag-v3">
                        <span className="badge-v3">OFFER</span>
                        <p>50% off your first 5 rides. Code: <strong>ECO50</strong></p>
                      </div>
                      <button className="cta-primary-black" onClick={() => setIsAuthOpen(true)}>Request a ride</button>
                    </div>
                    <div className="hero-visual-stage">
                      <HeroScene />
                    </div>
                  </div>
                </section>

                <section className="suggestions-section">
                  <div className="main-container">
                    <h2 className="section-title-uber">Suggestions</h2>
                    <div className="suggestions-grid-v3">
                      <div className="suggestion-card-v3">
                        <div className="card-info-v3">
                          <h3>Ride</h3>
                          <p>Request a ride, hop in, and go anytime.</p>
                          <button className="card-details-btn">Details</button>
                        </div>
                        <div className="card-visual-small">🚗</div>
                      </div>
                      <div className="suggestion-card-v3">
                        <div className="card-info-v3">
                          <h3>Reserve</h3>
                          <p>Book in advance for total peace of mind.</p>
                          <button className="card-details-btn">Details</button>
                        </div>
                        <div className="card-visual-small">📅</div>
                      </div>
                      <div className="suggestion-card-v3">
                        <div className="card-info-v3">
                          <h3>Group</h3>
                          <p>Split fares and ride with friends seamlessly.</p>
                          <button className="card-details-btn">Details</button>
                        </div>
                        <div className="card-visual-small">👥</div>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="how-it-works padding-80">
                  <div className="main-container">
                    <h2 className="section-title-uber text-center">How EcoRide Works</h2>
                    <div className="steps-grid">
                      <div className="step-item">
                        <div className="step-num">1</div>
                        <h4>Choose Destination</h4>
                        <p>Enter your location and destination on our terminal.</p>
                      </div>
                      <div className="step-item">
                        <div className="step-num">2</div>
                        <h4>Get Matched</h4>
                        <p>Linked with the nearest high-performance EV Node.</p>
                      </div>
                      <div className="step-item">
                        <div className="step-num">3</div>
                        <h4>Ride Live</h4>
                        <p>Track your ride and ETA in real-time with 3D routing.</p>
                      </div>
                    </div>
                  </div>
                </section>

                <section className="why-section grey-bg padding-80">
                  <div className="main-container grid-2-col">
                    <div className="why-text">
                      <h2 className="section-title-uber">Why EcoRide 3D?</h2>
                      <ul className="benefits-list-v4">
                        <li><strong>Lower Costs:</strong> 30% cheaper than traditional fuel-based rides.</li>
                        <li><strong>Quiet Comfort:</strong> No engine noise, just a smooth electric experience.</li>
                        <li><strong>Safe & Reliable:</strong> Top-rated drivers and real-time security.</li>
                      </ul>
                      <div className="trust-metrics">
                        <div><h4>15+</h4><p>Cities</p></div>
                        <div><h4>1M+</h4><p>Riders</p></div>
                        <div><h4>500k+</h4><p>Green Miles</p></div>
                      </div>
                    </div>
                    <div className="business-promo-box">
                      <h3>EcoRide for Business</h3>
                      <p>Corporate travel solutions for sustainable companies.</p>
                      <button className="auth-btn-solid">Learn More</button>
                    </div>
                  </div>
                </section>
              </main>

              <footer className="main-footer">
                <div className="main-container footer-grid">
                  <div className="footer-col">
                    <h3>ECORIDE 3D</h3>
                    <p>Visit Help Center</p>
                  </div>
                  <div className="footer-col">
                    <h4>Company</h4>
                    <p>About us</p><p>Our offerings</p><p>Newsroom</p>
                  </div>
                  <div className="footer-col">
                    <h4>Support</h4>
                    <p>Safety</p><p>Help Center</p>
                  </div>
                </div>
              </footer>
            </>
          } />

          {/* 2. RIDER HOME ROUTE */}
          <Route 
            path="/home" 
            element={isAuthenticated ? <RiderHome /> : <Navigate to="/" />} 
          />

          {/* 2. ADMIN ROUTE */}
          <Route 
            path="/admin" 
            element={isAuthenticated ? <AdminHome /> : <Navigate to="/" />} 
          />

          {/* 3. NECESSARY: DRIVER DASHBOARD ROUTE joda gaya hai */}
          <Route 
            path="/driver-dashboard" 
            element={isAuthenticated ? <DriverHome /> : <Navigate to="/" />} 
          />

        </Routes>

        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
      </div>
    </Router>
  );
}

export default App;