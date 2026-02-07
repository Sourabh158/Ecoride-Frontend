import axios from 'axios';

const API = axios.create({
  // Aapka live Gateway URL
  baseURL: 'https://api-gateway-n7gy.onrender.com', 
});

// Request Interceptor taaki Token har bar chala jaye
API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;