<template>
  <div>
    <el-card>
      <el-tabs v-model="activeTab" @tab-click="handleTabClick">
        <!-- 学生管理 -->
        <el-tab-pane label="学生管理" name="student">
          <el-form :inline="true" class="filter-form">
            <el-form-item label="姓名/学号">
              <el-input v-model="studentSearch.keyword" placeholder="姓名或学号" clearable @clear="loadStudents" />
            </el-form-item>
            <el-form-item label="班级">
              <el-select v-model="studentSearch.className" placeholder="全部" clearable @change="loadStudents">
                <el-option v-for="item in classOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
            <el-form-item label="专业">
              <el-select v-model="studentSearch.major" placeholder="全部" clearable @change="loadStudents">
                <el-option v-for="item in majorOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
            <el-form-item label="学院">
              <el-select v-model="studentSearch.college" placeholder="全部" clearable @change="loadStudents">
                <el-option v-for="item in collegeOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadStudents">查询</el-button>
              <el-button @click="resetStudentSearch">重置</el-button>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="openAddDialog('student')">新增学生</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="studentList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="name" label="姓名" />
            <el-table-column prop="gender" label="性别" />
            <el-table-column prop="studentId" label="学号" />
            <el-table-column prop="className" label="班级" />
            <el-table-column prop="major" label="专业" />
            <el-table-column prop="college" label="学院" />
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openEditDialog('student', row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDelete('student', row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="studentPageNum"
              v-model:page-size="studentPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="studentTotal"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleStudentSizeChange"
              @current-change="handleStudentCurrentChange"
            />
          </div>
        </el-tab-pane>

        <!-- 教师管理 -->
        <el-tab-pane label="教师管理" name="teacher">
          <el-form :inline="true" class="filter-form">
            <el-form-item label="姓名/工号">
              <el-input v-model="teacherSearch.keyword" placeholder="姓名或工号" clearable @clear="loadTeachers" />
            </el-form-item>
            <el-form-item label="院系">
              <el-select v-model="teacherSearch.department" placeholder="全部" clearable @change="loadTeachers">
                <el-option v-for="item in departmentOptions" :key="item" :label="item" :value="item" />
              </el-select>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadTeachers">查询</el-button>
              <el-button @click="resetTeacherSearch">重置</el-button>
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="openAddDialog('teacher')">新增教师</el-button>
            </el-form-item>
          </el-form>

          <el-table :data="teacherList" border stripe>
            <el-table-column prop="id" label="ID" width="80" />
            <el-table-column prop="username" label="用户名" />
            <el-table-column prop="name" label="姓名" />
            <el-table-column prop="gender" label="性别" />
            <el-table-column prop="teacherId" label="工号" />
            <el-table-column prop="department" label="院系" />
            <el-table-column prop="phone" label="手机号" />
            <el-table-column prop="email" label="邮箱" />
            <el-table-column label="操作" width="180">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="openEditDialog('teacher', row)">编辑</el-button>
                <el-button type="danger" size="small" @click="handleDelete('teacher', row.id)">删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <div class="pagination-container">
            <el-pagination
              v-model:current-page="teacherPageNum"
              v-model:page-size="teacherPageSize"
              :page-sizes="[5, 10, 20, 50]"
              :total="teacherTotal"
              layout="total, sizes, prev, pager, next, jumper"
              @size-change="handleTeacherSizeChange"
              @current-change="handleTeacherCurrentChange"
            />
          </div>
        </el-tab-pane>
      </el-tabs>
    </el-card>
    <!-- 新增/编辑对话框 -->
    <el-dialog
      :title="dialogTitle"
      v-model="dialogVisible"
      width="600px"
      @close="resetForm"
    >
      <el-form
        :model="formData"
        :rules="formRules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" :disabled="isEdit" />
        </el-form-item>
        <el-form-item label="密码" prop="password" :required="!isEdit">
          <el-input
            type="password"
            v-model="formData.password"
            placeholder="不填则保留原密码（编辑时）"
          />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="性别" prop="gender">
          <el-select v-model="formData.gender" placeholder="请选择性别">
            <el-option label="男" value="男" />
            <el-option label="女" value="女" />
          </el-select>
        </el-form-item>

        <!-- 学生特有字段 -->
        <template v-if="currentRole === 'student'">
          <el-form-item label="学号" prop="studentId">
            <el-input v-model="formData.studentId" />
          </el-form-item>
          <el-form-item label="班级" prop="className">
            <el-input v-model="formData.className" />
          </el-form-item>
          <el-form-item label="专业" prop="major">
            <el-input v-model="formData.major" />
          </el-form-item>
          <el-form-item label="学院" prop="college">
            <el-input v-model="formData.college" />
          </el-form-item>
          <el-form-item label="头像" prop="avatar">
            <el-input v-model="formData.avatar" placeholder="头像URL" />
          </el-form-item>
        </template>

        <!-- 教师特有字段 -->
        <template v-if="currentRole === 'teacher'">
          <el-form-item label="工号" prop="teacherId">
            <el-input v-model="formData.teacherId" />
          </el-form-item>
          <el-form-item label="院系" prop="department">
            <el-input v-model="formData.department" />
          </el-form-item>
          <el-form-item label="手机号" prop="phone">
            <el-input v-model="formData.phone" />
          </el-form-item>
          <el-form-item label="邮箱" prop="email">
            <el-input v-model="formData.email" />
          </el-form-item>
          <el-form-item label="头像" prop="avatar">
            <el-input v-model="formData.avatar" placeholder="头像URL" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getStudents, createStudent, updateStudent, deleteStudent,
  getClassOptions, getMajorOptions, getCollegeOptions,
  getTeachers, createTeacher, updateTeacher, deleteTeacher,
  getDepartmentOptions
} from '@/api/admin'

const activeTab = ref('student')
const studentList = ref([])
const teacherList = ref([])

// 分页状态
const studentPageNum = ref(1)
const studentPageSize = ref(10)
const studentTotal = ref(0)
const teacherPageNum = ref(1)
const teacherPageSize = ref(10)
const teacherTotal = ref(0)

// 搜索条件
const studentSearch = reactive({
  keyword: '',
  className: '',
  major: '',
  college: ''
})
const teacherSearch = reactive({
  keyword: '',
  department: ''
})

// 下拉选项
const classOptions = ref([])
const majorOptions = ref([])
const collegeOptions = ref([])
const departmentOptions = ref([])

// 对话框相关状态
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentRole = ref('student')
const currentId = ref(null)
const formRef = ref(null)

const formData = reactive({
  username: '',
  password: '',
  name: '',
  gender: '',
  studentId: '',
  className: '',
  major: '',
  college: '',
  teacherId: '',
  department: '',
  phone: '',
  email: '',
  avatar: ''
})

const formRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  studentId: [{ required: true, message: '请输入学号', trigger: 'blur' }],
  teacherId: [{ required: true, message: '请输入工号', trigger: 'blur' }]
}

// 加载选项
const loadOptions = async () => {
  if (activeTab.value === 'student') {
    const [classes, majors, colleges] = await Promise.all([
      getClassOptions(), getMajorOptions(), getCollegeOptions()
    ])
    classOptions.value = classes
    majorOptions.value = majors
    collegeOptions.value = colleges
  } else {
    departmentOptions.value = await getDepartmentOptions()
  }
}

// 加载学生列表（分页）
const loadStudents = async () => {
  try {
    const params = {
      page: studentPageNum.value - 1,
      size: studentPageSize.value
    }
    if (studentSearch.keyword) params.keyword = studentSearch.keyword
    if (studentSearch.className) params.className = studentSearch.className
    if (studentSearch.major) params.major = studentSearch.major
    if (studentSearch.college) params.college = studentSearch.college
    const res = await getStudents(params)
    studentList.value = res.content
    studentTotal.value = res.totalElements
  } catch (error) {
    ElMessage.error('加载学生数据失败')
  }
}

// 加载教师列表（分页）
const loadTeachers = async () => {
  try {
    const params = {
      page: teacherPageNum.value - 1,
      size: teacherPageSize.value
    }
    if (teacherSearch.keyword) params.keyword = teacherSearch.keyword
    if (teacherSearch.department) params.department = teacherSearch.department
    const res = await getTeachers(params)
    teacherList.value = res.content
    teacherTotal.value = res.totalElements
  } catch (error) {
    ElMessage.error('加载教师数据失败')
  }
}

const handleStudentSizeChange = (size) => {
  studentPageSize.value = size
  studentPageNum.value = 1
  loadStudents()
}

const handleStudentCurrentChange = (page) => {
  studentPageNum.value = page
  loadStudents()
}

const handleTeacherSizeChange = (size) => {
  teacherPageSize.value = size
  teacherPageNum.value = 1
  loadTeachers()
}

const handleTeacherCurrentChange = (page) => {
  teacherPageNum.value = page
  loadTeachers()
}

const resetStudentSearch = () => {
  studentSearch.keyword = ''
  studentSearch.className = ''
  studentSearch.major = ''
  studentSearch.college = ''
  studentPageNum.value = 1
  loadStudents()
}

const resetTeacherSearch = () => {
  teacherSearch.keyword = ''
  teacherSearch.department = ''
  teacherPageNum.value = 1
  loadTeachers()
}

const handleTabClick = () => {
  loadOptions()
  if (activeTab.value === 'student') {
    loadStudents()
  } else {
    loadTeachers()
  }
}

// 打开新增对话框
const openAddDialog = (role) => {
  currentRole.value = role
  isEdit.value = false
  dialogTitle.value = role === 'student' ? '新增学生' : '新增教师'
  resetForm()
  dialogVisible.value = true
}

// 打开编辑对话框
const openEditDialog = (role, row) => {
  currentRole.value = role
  isEdit.value = true
  currentId.value = row.id
  dialogTitle.value = role === 'student' ? '编辑学生' : '编辑教师'
  Object.assign(formData, row)
  formData.password = ''
  dialogVisible.value = true
}

const submitForm = async () => {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  try {
    const data = { ...formData }
    if (!data.password) delete data.password
    if (currentRole.value === 'student') {
      if (isEdit.value) {
        await updateStudent(currentId.value, data)
      } else {
        await createStudent(data)
      }
    } else {
      if (isEdit.value) {
        await updateTeacher(currentId.value, data)
      } else {
        await createTeacher(data)
      }
    }
    ElMessage.success(isEdit.value ? '更新成功' : '创建成功')
    dialogVisible.value = false
    // 重置分页到第一页并刷新
    if (currentRole.value === 'student') {
      studentPageNum.value = 1
      await loadStudents()
    } else {
      teacherPageNum.value = 1
      await loadTeachers()
    }
    await loadOptions()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handleDelete = (role, id) => {
  ElMessageBox.confirm('确定删除该用户吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      if (role === 'student') {
        await deleteStudent(id)
        if (studentList.value.length === 1 && studentPageNum.value > 1) {
          studentPageNum.value--
        }
        await loadStudents()
      } else {
        await deleteTeacher(id)
        if (teacherList.value.length === 1 && teacherPageNum.value > 1) {
          teacherPageNum.value--
        }
        await loadTeachers()
      }
      ElMessage.success('删除成功')
      await loadOptions()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const resetForm = () => {
  formData.username = ''
  formData.password = ''
  formData.name = ''
  formData.gender = ''
  formData.studentId = ''
  formData.className = ''
  formData.major = ''
  formData.college = ''
  formData.teacherId = ''
  formData.department = ''
  formData.phone = ''
  formData.email = ''
  formData.avatar = ''
  if (formRef.value) formRef.value.resetFields()
}

onMounted(() => {
  loadOptions()
  loadStudents()
})
</script>

<style scoped>
.filter-form {
  margin-bottom: 20px;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>