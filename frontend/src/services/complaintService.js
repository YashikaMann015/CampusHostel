import { apiRequest } from './api'

export async function getMyComplaints() {
    return apiRequest('/api/complaints/my')
}

export async function submitComplaint(complaintData) {
    return apiRequest('/api/complaints', {
        method: 'POST',
        body: JSON.stringify(complaintData),
    })
}

export async function closeComplaint(complaintId) {
    return apiRequest(`/api/complaints/${complaintId}/close`, {
        method: 'PATCH',
    })
}

export async function getAllComplaints() {
    return apiRequest('/api/complaints')
}

export async function assignComplaint(complaintId, staffId) {
    return apiRequest(`/api/complaints/${complaintId}/assign`, {
        method: 'PATCH',
        body: JSON.stringify({ staffId })
    })
}


export async function getAssignedComplaints() {
    return apiRequest('/api/complaints/assigned')
}
