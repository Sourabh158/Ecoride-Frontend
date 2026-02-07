import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import './DriverHome.css';

const DriverHome = () => {
    const [isOnline, setIsOnline] = useState(false);
    const [earnings, setEarnings] = useState(0);
    const [availableRides, setAvailableRides] = useState([]);
    const [driverData, setDriverData] = useState(null);
    // NEW STATE: Active ride tracking
    const [activeRide, setActiveRide] = useState(null); 
    
    const GATEWAY_URL = 'https://api-gateway-n7gy.onrender.com';
    const userId = localStorage.getItem("userId");
    const userEmail = localStorage.getItem("userEmail");

    // 1. Fetch Profile & Active Ride
    useEffect(() => {
        const fetchProfile = async () => {
            const res = await fetch(`${GATEWAY_URL}/users/${userId}`);
            const data = await res.json();
            setDriverData(data);
            setEarnings(data.earnings || 0);
            setIsOnline(data.isOnline || false);

            // NECESSARY CHANGE: Check if driver already has an ACCEPTED ride
            const ridesRes = await fetch(`${GATEWAY_URL}/rides/driver-history/${userId}`);
            const rides = await ridesRes.json();
            const current = rides.find(r => r.status === 'ACCEPTED');
            if (current) setActiveRide(current);
        };
        if(userId) fetchProfile();
    }, [userId]);

    // 2. Toggle Online Status
    const toggleOnline = async () => {
        const newStatus = !isOnline;
        try {
            const res = await fetch(`${GATEWAY_URL}/users/${userId}/toggle-online?status=${newStatus}`, {
                method: 'PUT'
            });
            if (res.ok) setIsOnline(newStatus);
        } catch (err) {
            alert("Connection Error!");
        }
    };

    // 3. Polling for Available Rides
    useEffect(() => {
        let interval;
        // NECESSARY CHANGE: Stop polling if there's an active ride
        if (isOnline && !activeRide) {
            interval = setInterval(async () => {
                const res = await fetch(`${GATEWAY_URL}/rides/available`);
                const data = await res.json();
                setAvailableRides(data);
            }, 5000); 
        }
        return () => clearInterval(interval);
    }, [isOnline, activeRide]);

    // 4. Accept Ride Logic
    const acceptRide = async (rideId) => {
        const res = await fetch(`${GATEWAY_URL}/rides/${rideId}/accept?driverId=${userId}`, {
            method: 'PUT'
        });
        const msg = await res.text();
        alert(msg);
        if(!msg.startsWith("Error")) {
            const acceptedRide = availableRides.find(r => r.id === rideId);
            setActiveRide(acceptedRide); // Set as active
            setAvailableRides([]);
        }
    };

    // 5. NEW FUNCTION: Complete Ride
    const finishRide = async () => {
        if(!activeRide) return;
        try {
            const res = await fetch(`${GATEWAY_URL}/rides/${activeRide.id}/complete`, {
                method: 'PUT'
            });
            const msg = await res.text();
            alert(msg);
            setActiveRide(null); // Clear active ride
            // Refresh earnings after completion
            const profileRes = await fetch(`${GATEWAY_URL}/users/${userId}`);
            const updatedData = await profileRes.json();
            setEarnings(updatedData.earnings || 0);
        } catch (err) {
            alert("Error finishing ride");
        }
    };

    return (
        <div className="driver-dashboard">
            <header className="driver-header">
                <div className="driver-brand">ECORIDE <span className="logo-3d">DRIVER</span></div>
                <div className="toggle-container">
                    <span className={isOnline ? "status-txt online" : "status-txt"}>
                        {isOnline ? "YOU'RE ONLINE" : "OFFLINE"}
                    </span>
                    <label className="switch">
                        <input type="checkbox" checked={isOnline} onChange={toggleOnline} />
                        <span className="slider round"></span>
                    </label>
                </div>
            </header>

            <div className="driver-main-layout">
                <div className="map-viewport">
                    <MapContainer center={[22.7196, 75.8577]} zoom={13} style={{ height: "100%", width: "100%" }}>
                        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                        <Marker position={[22.7196, 75.8577]}>
                            <Popup>You are here</Popup>
                        </Marker>
                    </MapContainer>
                </div>

                <aside className="driver-sidebar">
                    <div className="earnings-card">
                        <p>Total Balance</p>
                        <h2>₹{earnings.toFixed(2)}</h2>
                    </div>

                    <div className="requests-section">
                        {/* NECESSARY CHANGE: Show Active Ride Card if trip is in progress */}
                        {activeRide ? (
                            <div className="active-ride-card" style={{background: '#000', color: '#fff', padding: '15px', borderRadius: '12px'}}>
                                <h3 style={{color: '#10B981'}}>Active Trip</h3>
                                <p>📍 From: {activeRide.source}</p>
                                <p>🏁 To: {activeRide.destination}</p>
                                <p>Fare: ₹{activeRide.fare}</p>
                                <button className="accept-btn" onClick={finishRide} style={{marginTop: '10px', background: '#10B981'}}>COMPLETE TRIP</button>
                            </div>
                        ) : (
                            <>
                                <h4>New Requests ({availableRides.length})</h4>
                                {isOnline ? (
                                    availableRides.length > 0 ? (
                                        availableRides.map(ride => (
                                            <div className="ride-request-card" key={ride.id}>
                                                <div className="req-details">
                                                    <p className="loc">📍 From: {ride.source}</p>
                                                    <p className="loc">🏁 To: {ride.destination}</p>
                                                    <p className="fare">Fare: <b>₹{ride.fare}</b></p>
                                                </div>
                                                <button className="accept-btn" onClick={() => acceptRide(ride.id)}>ACCEPT</button>
                                            </div>
                                        ))
                                    ) : <p className="placeholder-txt">Finding rides nearby...</p>
                                ) : <p className="placeholder-txt">Go online to see requests</p>}
                            </>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default DriverHome;