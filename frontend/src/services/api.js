import axios from 'axios';

const api = axios.create({
    baseURL: 'http://127.0.0.1:8000/api/',
    headers: {
        'Content-Type': 'application/json',
    },
});

const savedToken = localStorage.getItem('meditrack_token');

if (savedToken) {
    api.defaults.headers.common.Authorization = `Token ${savedToken}`;
}

export default api;