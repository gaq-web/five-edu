import request from './index'

export const getTeacherProfile = () => {
    return request.get('/teacher/profile')
}

export const updateTeacherProfile = (data) => {
    return request.put('/teacher/profile', data)
}

export const changePassword = (data) => {
    return request.post('/teacher/change-password', data)
}

export const updateAvatar = (avatarUrl) => {
    return request.put('/teacher/avatar', { avatarUrl })
}

// 活动管理
export const getTeacherActivities = (category) => request.get('/teacher/activity/list', { params: { category } })
export const getActivityDetail = (id) => request.get(`/teacher/activity/${id}`)
export const createActivity = (data) => request.post('/teacher/activity', data)
export const updateActivity = (id, data) => request.put(`/teacher/activity/${id}`, data)
export const deleteActivity = (id) => request.delete(`/teacher/activity/${id}`)