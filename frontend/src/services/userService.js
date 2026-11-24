import { apiRequest } from './api'

export async function getMyProfile() {
    return apiRequest('/api/users/profile')
}

export async function createMyProfile(profileData) {
    return apiRequest('/api/users/profile', {
        method: 'POST',
        body: JSON.stringify(profileData),
    })
}

export async function updateMyProfile(profileData) {
    return apiRequest('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(profileData),
    })
}

export async function getAllStaff() {
    return apiRequest('/api/users/staff')
}