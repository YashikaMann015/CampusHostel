import { apiRequest } from './api'

export async function getMyNotifications() {
    return apiRequest('/api/notifications/my')
}

export async function markNotificationAsRead(notificationId) {
    return apiRequest(`/api/notifications/${notificationId}/read`, {
        method: 'PATCH',
    })
}
