import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthModal.css';

const AuthModal = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [authType, setAuthType] = useState('login');
  const [role, setRole] = useState('RIDER');
  const [fileName, setFileName] = useState('Select License Image');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    mobileNumber: '',
    password: '',
    vehicleNumber: ''
  });
  const [licenseFile, setLicenseFile] = useState(null);

  const GATEWAY_URL = 'https://api-gateway-n7gy.onrender.com/users';

  if (!isOpen) return null;

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleClose = () => {
    setAuthType('login');
    setFileName('Select License Image');
    setFormData({ name: '', email: '', mobileNumber: '', password: '', vehicleNumber: '' });
    setLicenseFile(null);
    onClose();
  };

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      const file = e.target.files[0];
      setFileName(file.name);
      setLicenseFile(file);
    }
  };

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      let response;
      if (authType === 'login') {
        response = await fetch(`${GATEWAY_URL}/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: formData.email, password: formData.password })
        });
        
        const result = await response.text();
        if (response.ok && !result.startsWith("Error")) {
          localStorage.setItem("token", result);
          localStorage.setItem("userEmail", formData.email);
          
          // NECESSARY CHANGE: Role fetch karna taaki ADMIN redirect ho sake
          const roleRes = await fetch(`${GATEWAY_URL}/get-role?email=${formData.email}`);
          const userRole = await roleRes.text(); 
          localStorage.setItem("userRole", userRole);

          const idRes = await fetch(`${GATEWAY_URL}/get-id?email=${formData.email}`);
          const userId = await idRes.text();
          localStorage.setItem("userId", userId);

          alert("Login Successful!");
          handleClose();
          
          // NECESSARY CHANGE: Redirect Logic for ADMIN
          if (userRole === 'ADMIN') {
            navigate('/admin');
          } else if (userRole === 'DRIVER') {
            navigate('/driver-dashboard');
          } else {
            navigate('/home');
          }
          
        } else {
          alert(result);
        }
      } else {
        if (role === 'DRIVER') {
          const data = new FormData();
          data.append('name', formData.name);
          data.append('email', formData.email);
          data.append('password', formData.password);
          data.append('vehicleNumber', formData.vehicleNumber);
          data.append('licenseImage', licenseFile);

          response = await fetch(`${GATEWAY_URL}/register/driver`, {
            method: 'POST',
            body: data 
          });
        } else {
          response = await fetch(`${GATEWAY_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, role: 'RIDER' })
          });
        }

        const msg = await response.text();
        alert(msg);
        if (response.ok) setAuthType('login');
      }
    } catch (err) {
      console.error("Auth Error:", err);
      alert("EcoRide Services are currently unreachable.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-container">
        <button className="auth-close-x" onClick={handleClose}>✕</button>
        
        <div className="auth-card">
          <div className="auth-logo-container">
            <h1 className="auth-brand-logo">
              ECORIDE <span className="auth-logo-3d">3D</span>
            </h1>
          </div>

          <form onSubmit={handleAuthSubmit}>
            {authType === 'login' && (
              <>
                <h2 className="auth-title">What's your email?</h2>
                <div className="auth-form-group">
                  <input 
                    name="email"
                    type="text" 
                    placeholder="Enter email" 
                    className="auth-input-main" 
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                  />
                  <input 
                    name="password"
                    type="password" 
                    placeholder="Password" 
                    className="auth-input-main" 
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                  />
                </div>
                <button type="submit" className="auth-btn-black" disabled={isLoading}>
                  {isLoading ? "Processing..." : "Continue"}
                </button>
                <div className="auth-divider"><span>or</span></div>
                <div className="social-auth-group">
                  <button type="button" className="btn-social">
                    <img src="https://img.icons8.com/color/24/google-logo.png" alt="google" />
                    Continue with Google
                  </button>
                </div>
                <p className="toggle-auth-text">
                  New to EcoRide? <span onClick={() => setAuthType('select-role')}>Sign up</span>
                </p>
              </>
            )}

            {authType === 'select-role' && (
              <div className="signup-step">
                <h2 className="auth-title">How do you want to use EcoRide?</h2>
                <div className="role-selection-grid">
                  <div className={`role-box ${role === 'RIDER' ? 'active' : ''}`} onClick={() => setRole('RIDER')}>
                    <span className="role-icon">🚶‍♂️</span>
                    <p>Rider</p>
                  </div>
                  <div className={`role-box ${role === 'DRIVER' ? 'active' : ''}`} onClick={() => setRole('DRIVER')}>
                    <span className="role-icon">🏎️</span>
                    <p>Driver</p>
                  </div>
                </div>
                <button type="button" className="auth-btn-black" onClick={() => setAuthType('signup')}>Next</button>
                <p className="toggle-auth-text" onClick={() => setAuthType('login')}>Back to login</p>
              </div>
            )}

            {authType === 'signup' && (
              <div className="signup-form-v4">
                <h2 className="auth-title">Register as {role}</h2>
                <div className="input-scroll-area">
                  <input name="name" type="text" placeholder="Full Name" className="auth-input-main" value={formData.name} onChange={handleInputChange} required />
                  <input name="email" type="email" placeholder="Email Address" className="auth-input-main" value={formData.email} onChange={handleInputChange} required />
                  <input name="mobileNumber" type="text" placeholder="Mobile Number" className="auth-input-main" value={formData.mobileNumber} onChange={handleInputChange} required />
                  <input name="password" type="password" placeholder="Create Password" className="auth-input-main" value={formData.password} onChange={handleInputChange} required />
                  
                  {role === 'DRIVER' && (
                    <>
                      <input name="vehicleNumber" type="text" placeholder="Vehicle Number" className="auth-input-main" value={formData.vehicleNumber} onChange={handleInputChange} required />
                      <div className="file-upload-wrapper">
                        <label htmlFor="license-upload" className="file-upload-label">
                          <span className="upload-icon">📁</span>
                          {fileName}
                        </label>
                        <input 
                          id="license-upload" 
                          type="file" 
                          accept="image/*" 
                          onChange={handleFileChange}
                          className="hidden-file-input" 
                          required
                        />
                      </div>
                    </>
                  )}
                </div>
                <button type="submit" className="auth-btn-black" disabled={isLoading}>
                  {isLoading ? "Creating Account..." : "Create Account"}
                </button>
                <p className="toggle-auth-text" onClick={() => setAuthType('select-role')}>Back</p>
              </div>
            )}
          </form>

          <p className="auth-disclaimer">
            By continuing, you agree to receive calls, including by autodialer, WhatsApp, or texts from EcoRide 3D.
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthModal;