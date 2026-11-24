
import { apiRequest } from './api'

export async function getAllHostels() {
    return apiRequest('/api/hostels')
}
