<template>
  <el-card>
    <h2>个人中心</h2>
    <el-form :model="profile" label-width="100px" style="max-width: 600px">
      <el-form-item label="头像">
        <div style="display: flex; align-items: center;">
          <el-avatar :size="80" :src="profile.avatar" />
          <el-upload
            class="avatar-uploader"
            action="/api/upload/avatar"
            :show-file-list="false"
            :on-success="handleAvatarSuccess"
            :before-upload="beforeAvatarUpload"
            :headers="uploadHeaders"
          >
            <el-button type="primary" plain size="small" style="margin-left: 20px">更换头像</el-button>
          </el-upload>
        </div>
      </el-form-item>
      <el-form-item label="学号">
        <el-input v-model="profile.studentId" disabled />
      </el-form-item>
      <el-form-item label="姓名">
        <el-input v-model="profile.name" disabled />
      </el-form-item>
      <el-form-item label="性别">
        <el-input v-model="profile.gender" disabled />
      </el-form-item>
      <el-form-item label="班级">
        <el-input v-model="profile.className" disabled />
      </el-form-item>
      <el-form-item label="专业">
        <el-input v-model="profile.major" disabled />
      </el-form-item>
      <el-form-item label="学院">
        <el-input v-model="profile.college" disabled />
      </el-form-item>
      <el-form-item>
        <el-button type="warning" @click="openChangePasswordDialog">修改密码</el-button>
      </el-form-item>
    </el-form>

    <!-- 修改密码弹窗（不变） -->
    <el-dialog title="修改密码" v-model="passwordDialogVisible" width="400px">
      <el-form :model="passwordForm" :rules="passwordRules" ref="passwordFormRef" label-width="100px">
        <el-form-item label="原密码" prop="oldPassword">
          <el-input type="password" v-model="passwordForm.oldPassword" autocomplete="off" />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input type="password" v-model="passwordForm.newPassword" autocomplete="off" />
        </el-form-item>
        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input type="password" v-model="passwordForm.confirmPassword" autocomplete="off" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitChangePassword">确定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getStudentProfile, changePassword, updateAvatar } from '@/api/student'

const profile = reactive({
  name: '',
  gender: '',
  studentId: '',
  className: '',
  major: '',
  college: '',
  avatar: ''
})

const passwordDialogVisible = ref(false)
const passwordFormRef = ref(null)
const passwordForm = ref({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== passwordForm.value.newPassword) {
          callback(new Error('两次输入密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem('token')}`
}

const fetchProfile = async () => {
  try {
    const data = await getStudentProfile()
    Object.assign(profile, data)
  } catch (error) {
    ElMessage.error('获取个人信息失败')
  }
}

const openChangePasswordDialog = () => {
  passwordForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
  passwordDialogVisible.value = true
}

const submitChangePassword = async () => {
  await passwordFormRef.value.validate()
  try {
    await changePassword({
      oldPassword: passwordForm.value.oldPassword,
      newPassword: passwordForm.value.newPassword
    })
    ElMessage.success('密码修改成功，请重新登录')
    passwordDialogVisible.value = false
    setTimeout(() => {
      location.href = '/login'
    }, 1500)
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '修改失败')
  }
}

const handleAvatarSuccess = async (response, file) => {
  if (response && response.url) {
    try {
      await updateAvatar(response.url)
      profile.avatar = response.url
      ElMessage.success('头像更新成功')
    } catch (error) {
      ElMessage.error('头像保存失败')
    }
  } else {
    ElMessage.error('上传失败')
  }
}

const beforeAvatarUpload = (file) => {
  const isJPGorPNG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isJPGorPNG) {
    ElMessage.error('头像只能是 JPG/PNG 格式')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('头像大小不能超过 2MB')
    return false
  }
  return true
}

onMounted(() => {
  fetchProfile()
})
</script>

<style scoped>
.avatar-uploader {
  display: inline-block;
}
</style>