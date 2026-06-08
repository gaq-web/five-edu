import request from './index'

export const getStudentProfile = () => {
    return request.get('/student/profile')
}

export const changePassword = (data) => {
    return request.post('/student/change-password', data)
}

export const updateStudentProfile = (data) => {
    return request.put('/student/profile', data)
}

export const updateAvatar = (avatarUrl) => {
    return request.put('/student/avatar', { avatarUrl })
}

// 获取活动列表
export const getActivities = (category) => request.get('/student/activity/list', { params: { category } })

// 报名活动
export const registerActivity = (activityId) => request.post('/student/activity/register', null, { params: { activityId } })

// 取消报名
export const cancelActivity = (activityId) => request.post('/student/activity/cancel', null, { params: { activityId } })

// 创建作品
export const createArtWork = (data) => request.post('/student/art-work', data)
// 更新作品
export const updateArtWork = (id, data) => request.put(`/student/art-work/${id}`, data)
// 发布作品
export const publishArtWork = (id) => request.post(`/student/art-work/${id}/publish`)
// 获取我的作品
export const getMyArtWorks = () => request.get('/student/my-artworks')
// 删除作品
export const deleteArtWork = (id) => request.delete(`/student/art-work/${id}`)
// 获取所有作品（作品广场）
export const getAllArtWorks = () => request.get('/student/art-works/all')

// 获取分页作品
export const getArtWorksPage = (page, size) => request.get('/student/art-works/page', { params: { page, size } })

export const unpublishArtWork = (id) => request.post(`/student/art-work/${id}/unpublish`)

// 点赞/取消点赞
export const toggleLike = (artWorkId) => request.post(`/student/art-work/${artWorkId}/like`)

// 获取点赞状态
export const getLikeStatus = (artWorkId) => request.get(`/student/art-work/${artWorkId}/like-status`)

// 发表评论
export const addComment = (artWorkId, content) => request.post(`/student/art-work/${artWorkId}/comment`, { content })

// 获取评论列表
export const getComments = (artWorkId, page, size) => request.get(`/student/art-work/${artWorkId}/comments`, { params: { page, size } })

export const getSmartRecommendations = () => request.get('/student/activity/smart-recommendations')

export const deleteComment = (commentId) => request.delete(`/student/comment/${commentId}`)




