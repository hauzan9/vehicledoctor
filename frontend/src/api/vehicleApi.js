import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
})

export const getVehicles = () => api.get('/vehicles')
export const addVehicle = (data) => api.post('/vehicles', data)
export const removeVehicle = (id) => api.delete(`/vehicles/${id}`)
export const diagnoseVehicle = (data) => api.post('/diagnose', data)
export const getHistory = () => api.get('/history')
