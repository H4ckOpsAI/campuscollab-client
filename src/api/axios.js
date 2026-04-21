import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:5001',
});

// Add a request interceptor to attach the token
API.interceptors.request.use((req) => {
    if (localStorage.getItem('token')) {
        req.headers.Authorization = `Bearer ${localStorage.getItem('token')}`;
    }
    return req;
});

export default API;
