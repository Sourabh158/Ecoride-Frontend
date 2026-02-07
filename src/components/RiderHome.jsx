import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './RiderHome.css';

const carIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/744/744465.png',
    iconSize: [32, 32],
});

function RecenterMap({ coords }) {
    const map = useMap();
    useEffect(() => {
        if (coords.lat) map.setView([coords.lat, coords.lng], 13);
    }, [coords]);
    return null;
}

const RiderHome = () => {
    const navigate = useNavigate();
    const [pickup, setPickup] = useState({ name: '', lat: null, lng: null });
    const [dropoff, setDropoff] = useState({ name: '', lat: null, lng: null });
    const [suggestions, setSuggestions] = useState([]);
    const [activeInput, setActiveInput] = useState(null); 
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    
    // --- States for backend integration ---
    const [userRides, setUserRides] = useState([]);
    const [showActivity, setShowActivity] = useState(false);
    const [userProfile, setUserProfile] = useState(null);
    const [activeRide, setActiveRide] = useState(null);

    const GATEWAY_URL = 'https://api-gateway-n7gy.onrender.com';
    const rawEmail = localStorage.getItem("userEmail") || "User";
    const userEmail = rawEmail.toLowerCase().trim(); 
    const userName = userEmail.split('@')[0].toUpperCase();

    // 1. User Profile fetch karne ke liye (Sidebar ke liye)
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await fetch(`${GATEWAY_URL}/users/profile`, {
                    headers: { 'loggedInUser': userEmail }
                });
                if (res.ok) {
                    const data = await res.json();
                    setUserProfile(data);
                }
            } catch (err) { console.error("Profile fetch error:", err); }
        };
        fetchProfile();
    }, [userEmail]);

    // 2. AUTO-REFRESH LOGIC: Har 12 seconds mein status refresh karega
    const fetchMyRides = useCallback(async () => {
        try {
            const res = await fetch(`${GATEWAY_URL}/rides/my-rides`, {
                headers: { 'loggedInUser': userEmail }
            });
            if (res.ok) {
                const data = await res.json();
                setUserRides(data);
                // logic to identify active ride
                const current = data.find(r => ["REQUESTED", "ACCEPTED", "COMPLETED"].includes(r.status));
                setActiveRide(current || null);
            }
        } catch (err) {
            console.error("Error fetching rides:", err);
        }
    }, [userEmail, GATEWAY_URL]);

    useEffect(() => {
        fetchMyRides();
        const interval = setInterval(fetchMyRides, 12000);
        return () => clearInterval(interval);
    }, [fetchMyRides]);

    // 3. RAZORPAY PAYMENT INTEGRATION
    const handlePayment = (ride) => {
        const options = {
            key: "rzp_test_RpjVgDaher9T9K", // Replace with your actual Razorpay Key
            amount: ride.fare * 100,
            currency: "INR",
            name: "EcoRide 3D",
            description: "Ride Fare Payment",
            order_id: ride.razorpayOrderId,
            handler: async (response) => {
                const res = await fetch(`${GATEWAY_URL}/rides/payment/verify`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(response)
                });
                const result = await res.text();
                alert(result);
                fetchMyRides();
            },
            prefill: { email: userEmail },
            theme: { color: "#10B981" }
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
    };

    // 4. CANCEL RIDE FUNCTION
    const handleCancelRide = async (rideId) => {
        if (!window.confirm("Bhai, ride cancel karni hai?")) return;
        try {
            const res = await fetch(`${GATEWAY_URL}/rides/${rideId}/cancel`, {
                method: 'PUT',
                headers: { 'loggedInUser': userEmail }
            });
            const result = await res.text();
            alert(result);
            fetchMyRides();
        } catch (err) { alert("Cancellation failed."); }
    };

    const fetchSuggestions = async (query, type) => {
        setActiveInput(type);
        if (query.length < 3) {
            setSuggestions([]);
            return;
        }
        try {
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&countrycodes=in`);
            const data = await res.json();
            setSuggestions(data);
        } catch (err) {
            console.error("Geocoding Error:", err);
        }
    };

    const handleSelect = (item) => {
        const data = { name: item.display_name, lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
        if (activeInput === 'pickup') setPickup(data);
        else setDropoff(data);
        setSuggestions([]);
    };

    const handleBookRide = async () => {
        if (pickup.lat === null || dropoff.lat === null) {
            alert("Bhai, pehle list se locations select kar lo!");
            return;
        }
        setLoading(true);
        const rideData = {
            source: pickup.name,
            destination: dropoff.name,
            sourceLat: Number(pickup.lat),
            sourceLng: Number(pickup.lng),
            destinationLat: Number(dropoff.lat),
            destinationLng: Number(dropoff.lng),
            riderEmail: userEmail 
        };
        try {
            const res = await fetch(`${GATEWAY_URL}/rides/book`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'loggedInUser': userEmail },
                body: JSON.stringify(rideData)
            });
            const result = await res.text();
            if (res.status === 404) alert("Error: User not registered in database!");
            else alert("Success: " + result);
            fetchMyRides(); 
        } catch (err) {
            alert("Network Error: Connectivity failed.");
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div className="rider-dashboard">
            <nav className="rider-nav">
                <div className="nav-left">
                    <h1 className="brand-logo">ECORIDE <span className="logo-3d">3D</span></h1>
                    <div className="nav-links"><span className="active-link">Ride</span></div>
                </div>
                <div className="nav-right">
                    <button className="btn-activity-visible" onClick={() => { fetchMyRides(); setShowActivity(!showActivity); }}>
                        <span className="btn-icon">📋</span> Activity
                    </button>
                    <div className="user-profile-visible-trigger" onClick={() => setIsProfileOpen(!isProfileOpen)}>
                        <div className="avatar-visible">👤</div>
                        <span className="arrow-down-bold">▼</span>
                    </div>
                </div>
            </nav>

            <div className="main-content">
                <div className="booking-panel">
                    
                    {/* LIVE ACTIVE RIDE BANNER */}
                    {activeRide && (
                        <div className="active-ride-card" style={{ background: '#000', color: '#fff', padding: '15px', borderRadius: '12px', marginBottom: '15px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h4 style={{ color: '#10B981', margin: 0 }}>{activeRide.status === 'ACCEPTED' ? 'Driver on the way' : activeRide.status}</h4>
                                {activeRide.status === 'REQUESTED' && (
                                    <button onClick={() => handleCancelRide(activeRide.id)} style={{ background: 'red', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', padding: '2px 8px' }}>Cancel</button>
                                )}
                            </div>
                            <p style={{ fontSize: '12px', marginTop: '10px' }}>📍 To: {activeRide.destination.substring(0, 30)}...</p>
                            <p style={{ fontSize: '14px', fontWeight: 'bold' }}>Fare: ₹{activeRide.fare?.toFixed(2)}</p>
                            {activeRide.status === 'COMPLETED' && (
                                <button onClick={() => handlePayment(activeRide)} style={{ background: '#10B981', border: 'none', color: '#fff', borderRadius: '6px', width: '100%', padding: '10px', marginTop: '10px', cursor: 'pointer' }}>Pay Now</button>
                            )}
                        </div>
                    )}

                    <div className="promo-banner">
                        <span className="promo-icon">🏷️</span> Congrats! You've unlocked up to 100% off...
                    </div>
                    <h2 className="panel-title">{activeRide ? "Active Trip" : "Get a ride"}</h2>

                    <div className="location-inputs" style={{ opacity: activeRide ? 0.5 : 1, pointerEvents: activeRide ? 'none' : 'auto' }}>
                        <div className="input-row">
                            <span className="dot pickup-dot"></span>
                            <input 
                                type="text" 
                                placeholder="Pickup location" 
                                value={pickup.name} 
                                onChange={(e) => {
                                    setPickup({ ...pickup, name: e.target.value });
                                    fetchSuggestions(e.target.value, 'pickup');
                                }}
                            />
                        </div>
                        <div className="input-row">
                            <span className="square drop-square"></span>
                            <input 
                                type="text" 
                                placeholder="Dropoff location" 
                                value={dropoff.name} 
                                onChange={(e) => {
                                    setDropoff({ ...dropoff, name: e.target.value });
                                    fetchSuggestions(e.target.value, 'dropoff');
                                }}
                            />
                        </div>
                    </div>

                    {suggestions.length > 0 && (
                        <div className="suggestions-container" style={{ position: 'relative', zIndex: 1000 }}>
                            {suggestions.map((item, idx) => (
                                <div key={idx} className="suggestion-row" onClick={() => handleSelect(item)}>
                                    📍 {item.display_name}
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="booking-options">
                        <div className="option-select">🕒 Pickup now ▼</div>
                        <div className="option-select">👤 For me ▼</div>
                    </div>

                    <button 
                        className="btn-search" 
                        onClick={handleBookRide}
                        disabled={loading || !!activeRide}
                        style={{ backgroundColor: activeRide ? '#10B981' : (pickup.lat && dropoff.lat ? 'black' : '#666'), cursor: (loading || activeRide) ? 'not-allowed' : 'pointer' }}
                    >
                        {loading ? "Processing..." : activeRide ? "Ride Tracked" : (pickup.lat && dropoff.lat) ? "Book Ride" : "Select Locations"}
                    </button>

                    {showActivity && (
                        <div className="activity-section-overlay" style={{ marginTop: '20px', padding: '15px', background: '#f9f9f9', borderRadius: '8px', border: '1px solid #ddd' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <h3>Your Recent Rides</h3>
                                <button onClick={() => setShowActivity(false)} style={{ border: 'none', background: 'none', cursor: 'pointer', fontSize: '18px' }}>✖</button>
                            </div>
                            <div className="ride-list" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                {userRides.length === 0 ? <p>No rides found.</p> : userRides.map((ride) => (
                                    <div key={ride.id} style={{ padding: '10px 0', borderBottom: '1px solid #eee' }}>
                                        <p style={{ margin: 0, fontSize: '14px' }}><strong>To:</strong> {ride.destination.substring(0, 30)}...</p>
                                        <p style={{ margin: 0, fontSize: '12px', color: '#666' }}>Status: <span style={{ color: ride.status === 'ACCEPTED' ? 'green' : ride.status === 'CANCELLED' ? 'red' : 'orange' }}>{ride.status}</span> | Fare: ₹{ride.fare?.toFixed(2)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="map-panel">
                    <MapContainer center={[26.2183, 78.1828]} zoom={13} zoomControl={false} style={{ height: "100%", width: "100%" }}>
                        <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
                        {pickup.lat && <Marker position={[pickup.lat, pickup.lng]} />}
                        {dropoff.lat && <Marker position={[dropoff.lat, dropoff.lng]} />}
                        <Marker position={[26.2200, 78.1900]} icon={carIcon}><Popup>EcoRide EV - Available</Popup></Marker>
                        <RecenterMap coords={pickup.lat ? pickup : { lat: 26.2183, lng: 78.1828 }} />
                    </MapContainer>
                </div>

                {isProfileOpen && (
                    <div className="profile-overlay" onClick={() => setIsProfileOpen(false)}>
                        <div className="profile-side-panel" onClick={e => e.stopPropagation()}>
                            <div className="panel-user-header">
                                <h2 className="user-name">{userProfile ? userProfile.name : userName}</h2>
                                <div className="large-avatar">👤</div>
                            </div>
                            <div className="quick-action-grid">
                                <div className="action-tile"><span>🆘</span><p>Help</p></div>
                                <div className="action-tile"><span>💳</span><p>Wallet</p></div>
                                <div className="action-tile" onClick={() => { fetchMyRides(); setShowActivity(true); setIsProfileOpen(false); }}><span>🕒</span><p>History</p></div>
                            </div>
                            <div className="wallet-card">
                                <p className="label">Eco Cash Balance</p>
                                <h3 className="balance">₹0.00</h3>
                            </div>
                            <div className="menu-options">
                                <p className="menu-item logout-text" onClick={handleLogout}>Sign out</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default RiderHome;