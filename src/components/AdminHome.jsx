import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AdminHome.css';

const AdminHome = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('overview');
    const [stats, setStats] = useState({
        totalRides: 0,
        activeDrivers: 0,
        totalEarnings: "₹0",
        pendingVerifications: 0
    });
    const [recentTrips, setRecentTrips] = useState([]);
    const [pendingDrivers, setPendingDrivers] = useState([]);
    const [allUsers, setAllUsers] = useState([]); // NECESSARY: Users state

    const GATEWAY_URL = 'https://api-gateway-n7gy.onrender.com';

    // 1. Fetch Dashboard Stats & Trips
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const rideRes = await fetch(`${GATEWAY_URL}/rides/admin/stats`);
                const rideData = await rideRes.json();

                const userRes = await fetch(`${GATEWAY_URL}/users/admin/stats`);
                const userData = await userRes.json();

                setStats({
                    totalRides: rideData.totalRides || 0,
                    activeDrivers: userData.activeDrivers || 0,
                    totalEarnings: `₹${(rideData.totalRevenue || 0).toLocaleString()}`,
                    pendingVerifications: userData.pendingVerifications || 0
                });
                setRecentTrips(rideData.recentTrips || []);
            } catch (err) {
                console.error("Dashboard Stats Error:", err);
            }
        };
        fetchDashboardData();
    }, []);

    // 2. Fetch Pending Drivers OR All Users
    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch(`${GATEWAY_URL}/users/all`);
                const data = await res.json();
                
                if (activeTab === 'verify') {
                    setPendingDrivers(data.filter(u => u.role === 'DRIVER' && !u.isApproved));
                } else if (activeTab === 'users') {
                    setAllUsers(data);
                }
            } catch (err) {
                console.error("Fetch Error:", err);
            }
        };
        fetchData();
    }, [activeTab]);

    // 3. Approve Driver Logic
    const handleApprove = async (id) => {
        if (window.confirm("Approve this driver?")) {
            const res = await fetch(`${GATEWAY_URL}/users/admin/approve-driver/${id}`, {
                method: 'PUT'
            });
            if (res.ok) {
                alert("Driver Approved Successfully!");
                setPendingDrivers(pendingDrivers.filter(d => d.id !== id));
            }
        }
    };

    const handleLogout = () => {
        localStorage.clear();
        navigate('/');
    };

    return (
        <div className="admin-container">
            <nav className="admin-nav">
                <div className="nav-left">
                    <h1 className="brand-logo">ECORIDE <span className="logo-3d">ADMIN</span></h1>
                </div>
                <div className="nav-right">
                    <button className="logout-btn-minimal" onClick={handleLogout}>Logout 🚪</button>
                    <div className="admin-profile">
                        <div className="circle-avatar">A</div>
                    </div>
                </div>
            </nav>

            <div className="admin-layout">
                <aside className="admin-sidebar">
                    <div className={`menu-item ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>📊 Overview</div>
                    <div className={`menu-item ${activeTab === 'verify' ? 'active' : ''}`} onClick={() => setActiveTab('verify')}>✅ Verifications ({stats.pendingVerifications})</div>
                    <div className={`menu-item ${activeTab === 'users' ? 'active' : ''}`} onClick={() => setActiveTab('users')}>👥 All Users</div>
                </aside>

                <main className="admin-main">
                    {/* OVERVIEW TAB */}
                    {activeTab === 'overview' && (
                        <>
                            <h2 className="section-title">System Dashboard</h2>
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <p>Total Rides</p>
                                    <h3>{stats.totalRides}</h3>
                                </div>
                                <div className="stat-card">
                                    <p>Active Drivers</p>
                                    <h3>{stats.activeDrivers}</h3>
                                </div>
                                <div className="stat-card highlight">
                                    <p>Revenue</p>
                                    <h3>{stats.totalEarnings}</h3>
                                </div>
                            </div>
                            <div className="data-table-container">
                                <h4 className="table-heading">Recent Trips</h4>
                                <table className="uber-table">
                                    <thead>
                                        <tr>
                                            <th>Rider</th>
                                            <th>Status</th>
                                            <th>Fare</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recentTrips.map((trip) => (
                                            <tr key={trip.id}>
                                                <td>{trip.riderEmail}</td>
                                                <td><span className={`status-pill ${trip.status.toLowerCase()}`}>{trip.status}</span></td>
                                                <td>₹{trip.fare}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}

                    {/* VERIFY TAB */}
                    {activeTab === 'verify' && (
                        <div className="verification-section">
                            <h2 className="section-title">Pending Driver Verifications</h2>
                            <div className="verification-grid">
                                {pendingDrivers.length > 0 ? pendingDrivers.map(driver => (
                                    <div className="driver-verify-card" key={driver.id}>
                                        <div className="driver-info">
                                            <h4>{driver.name}</h4>
                                            <p>{driver.email}</p>
                                            <p>Vehicle: <b>{driver.vehicleNumber}</b></p>
                                        </div>
                                        <button className="approve-btn" onClick={() => handleApprove(driver.id)}>Approve ✅</button>
                                    </div>
                                )) : <p>No pending verifications! 🎉</p>}
                            </div>
                        </div>
                    )}

                    {/* NECESSARY: ALL USERS TAB */}
                    {activeTab === 'users' && (
                        <div className="users-section">
                            <h2 className="section-title">All Registered Users</h2>
                            <div className="data-table-container">
                                <table className="uber-table">
                                    <thead>
                                        <tr>
                                            <th>Name</th>
                                            <th>Email</th>
                                            <th>Role</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {allUsers.map(user => (
                                            <tr key={user.id}>
                                                <td>{user.name}</td>
                                                <td>{user.email}</td>
                                                <td><b className="role-tag">{user.role}</b></td>
                                                <td>
                                                    <span className={`status-pill ${user.role === 'DRIVER' ? (user.isApproved ? 'completed' : 'pending') : 'completed'}`}>
                                                        {user.role === 'DRIVER' ? (user.isApproved ? 'Approved' : 'Pending') : 'Active'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

export default AdminHome;