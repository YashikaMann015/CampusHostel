import { apiRequest } from './api'

export const getAnalyticsOverview = () =>
    apiRequest('/api/analytics/overview')

export const getCategoryAnalytics = () =>
    apiRequest('/api/analytics/categories')

export const getPriorityAnalytics = () =>
    apiRequest('/api/analytics/priorities')

export const getMonthlyAnalytics = () =>
    apiRequest('/api/analytics/monthly')

export const getStaffPerformance = () =>
    apiRequest('/api/analytics/staff-performance')