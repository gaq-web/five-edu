import request from './index'

export const getActivitiesByCategory = (category) => {
    return request.get('/student/activity/list', { params: { category } })
}