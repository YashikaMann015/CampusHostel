import { apiRequest } from './api'

export async function getMyAssignments() {
    return apiRequest('/api/assignments/my')
}

export async function createAssignment(assignmentData) {
    return apiRequest('/api/assignments', {
        method: 'POST',
        body: JSON.stringify(assignmentData),
    })
}

export async function acceptAssignment(assignmentId) {
    return apiRequest(`/api/assignments/${assignmentId}/accept`, {
        method: 'PATCH',
    })
}

export async function startAssignment(assignmentId) {
    return apiRequest(`/api/assignments/${assignmentId}/start`, {
        method: 'PATCH',
    })
}

export async function completeAssignment(assignmentId) {
    return apiRequest(`/api/assignments/${assignmentId}/complete`, {
        method: 'PATCH',
    })
}
