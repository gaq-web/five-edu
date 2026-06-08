import request from './index'

// ==================== 管理员个人信息 ====================
export const getAdminProfile = () => request.get('/admin/profile')
export const updateAdminProfile = (data) => request.put('/admin/profile', data)
export const changePassword = (data) => request.post('/admin/change-password', data)
export const updateAvatar = (avatarUrl) => request.put('/admin/avatar', { avatarUrl })

// ==================== 学生管理 ====================
export const getStudents = (params) => request.get('/admin/students', { params })
export const getStudentById = (id) => request.get(`/admin/students/${id}`)
export const createStudent = (data) => request.post('/admin/students', data)
export const updateStudent = (id, data) => request.put(`/admin/students/${id}`, data)
export const deleteStudent = (id) => request.delete(`/admin/students/${id}`)

// 学生管理选项接口（班级、专业、学院）
export const getClassOptions = () => request.get('/admin/students/options/classes')
export const getMajorOptions = () => request.get('/admin/students/options/majors')
export const getCollegeOptions = () => request.get('/admin/students/options/colleges')

// ==================== 教师管理 ====================
export const getTeachers = (params) => request.get('/admin/teachers', { params })
export const getTeacherById = (id) => request.get(`/admin/teachers/${id}`)
export const createTeacher = (data) => request.post('/admin/teachers', data)
export const updateTeacher = (id, data) => request.put(`/admin/teachers/${id}`, data)
export const deleteTeacher = (id) => request.delete(`/admin/teachers/${id}`)

// 教师管理选项接口（院系）
export const getDepartmentOptions = () => request.get('/admin/teachers/options/departments')