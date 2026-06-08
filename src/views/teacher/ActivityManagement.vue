<template>
  <div class="activity-management">
    <h2 class="page-title">活动管理</h2>
    <!-- 顶部横向分类栏 + 新增按钮 -->
    <div class="toolbar">
      <div class="category-tabs">
        <el-button
          v-for="cat in categories"
          :key="cat.value"
          :type="activeCategory === cat.value ? 'primary' : 'default'"
          @click="changeCategory(cat.value)"
        >
          {{ cat.label }}
        </el-button>
      </div>
      <el-button type="success" @click="openAddDialog">+ 发布活动</el-button>
    </div>

    <!-- 活动卡片列表 -->
    <div class="card-grid" v-loading="loading">
      <el-card
        v-for="item in activityList"
        :key="item.id"
        class="activity-card"
        shadow="hover"
      >
        <img :src="item.coverImage" class="cover" />
        <div class="card-content">
          <div class="card-title">{{ item.title }}</div>
          <div class="card-desc">{{ item.description }}</div>
          <div class="card-info">
            <div>📍 {{ item.location }}</div>
            <div>⏰ {{ item.startTime }}</div>
            <div>👥 参与人数上限：{{ item.participantCount }}</div>
            <div>🎁 加分：{{ formatBonusType(item.bonusType) }} +{{ item.bonusValue || 0 }}</div>
          </div>
          <div class="card-footer">
            <el-button type="primary" size="small" @click="openEditDialog(item)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(item.id)">删除</el-button>
          </div>
        </div>
      </el-card>
      <el-empty v-if="!loading && activityList.length === 0" description="暂无活动" />
    </div>

    <!-- 新增/编辑对话框（复用活动发布表单） -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="600px" @close="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="活动名称" prop="title">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="活动类型" prop="category">
          <el-select v-model="form.category">
            <el-option label="学术拓展" value="academic" />
            <el-option label="文化教育" value="cultural" />
            <el-option label="体育健康" value="sports" />
            <el-option label="艺术审美" value="art" />
            <el-option label="实践劳动" value="labor" />
          </el-select>
        </el-form-item>
        <el-form-item label="活动时间" prop="startTime">
          <el-date-picker v-model="form.startTime" type="datetime" value-format="YYYY-MM-DD HH:mm:ss" />
        </el-form-item>
        <el-form-item label="活动地点" prop="location">
          <el-input v-model="form.location" />
        </el-form-item>
        <el-form-item label="活动描述" prop="description">
          <el-input type="textarea" v-model="form.description" rows="3" />
        </el-form-item>
        <el-form-item label="封面图片" prop="coverImage">
          <el-upload
            action="/api/upload/image"
            :headers="uploadHeaders"
            :on-success="handleCoverSuccess"
            :before-upload="beforeUpload"
            :show-file-list="false"
          >
            <el-button size="small">上传封面</el-button>
          </el-upload>
          <div v-if="form.coverImage" class="cover-preview"><img :src="form.coverImage" width="80" /></div>
        </el-form-item>
        <el-form-item label="参与人数" prop="participantCount">
          <el-input-number v-model="form.participantCount" :min="0" />
        </el-form-item>
        <el-form-item label="活动状态" prop="status">
          <el-select v-model="form.status">
            <el-option label="未开始" :value="0" />
            <el-option label="进行中" :value="1" />
            <el-option label="已结束" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="加分类型" prop="bonusType">
          <el-select v-model="form.bonusType" clearable>
            <el-option label="德育分" value="moral" />
            <el-option label="智育分" value="intellectual" />
            <el-option label="体育分" value="physical" />
            <el-option label="美育分" value="aesthetic" />
            <el-option label="劳育分" value="labor" />
          </el-select>
        </el-form-item>
        <el-form-item label="分值" prop="bonusValue">
          <el-select v-model="form.bonusValue" clearable>
            <el-option label="+1" :value="1" />
            <el-option label="+2" :value="2" />
            <el-option label="+3" :value="3" />
            <el-option label="+5" :value="5" />
            <el-option label="+10" :value="10" />
            <el-option label="+15" :value="15" />
            <el-option label="+20" :value="20" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getTeacherActivities, createActivity, updateActivity, deleteActivity } from '@/api/teacher'

const categories = [
  { label: '全部', value: '' },
  { label: '学术拓展', value: '学术拓展' },
  { label: '文化教育', value: '文化教育' },
  { label: '体育健康', value: '体育健康' },
  { label: '艺术审美', value: '艺术审美' },
  { label: '实践劳动', value: '实践劳动' }
]
const activeCategory = ref('')
const activityList = ref([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const editId = ref(null)
const formRef = ref(null)
const submitLoading = ref(false)

const form = ref({
  title: '',
  category: '',
  startTime: '',
  location: '',
  description: '',
  coverImage: '',
  participantCount: 0,
  status: 0,
  bonusType: '',
  bonusValue: null
})

const rules = {
  title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择活动类型', trigger: 'change' }],
  startTime: [{ required: true, message: '请选择活动时间', trigger: 'change' }],
  location: [{ required: true, message: '请输入活动地点', trigger: 'blur' }],
  description: [{ required: true, message: '请输入活动描述', trigger: 'blur' }]
}

const uploadHeaders = { Authorization: `Bearer ${localStorage.getItem('token')}` }

const formatBonusType = (type) => {
  const map = { moral: '德育', intellectual: '智育', physical: '体育', aesthetic: '美育', labor: '劳育' }
  return map[type] || type
}

const changeCategory = async (cat) => {
  activeCategory.value = cat
  await loadActivities()
}

const loadActivities = async () => {
  loading.value = true
  try {
    const res = await getTeacherActivities(activeCategory.value)
    activityList.value = res
  } catch (error) {
    ElMessage.error('加载活动失败')
  } finally {
    loading.value = false
  }
}

const openAddDialog = () => {
  isEdit.value = false
  dialogTitle.value = '发布活动'
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (row) => {
  isEdit.value = true
  editId.value = row.id
  dialogTitle.value = '编辑活动'
  Object.assign(form.value, row)
  dialogVisible.value = true
}

const submitForm = async () => {
  await formRef.value.validate()
  submitLoading.value = true
  try {
    if (isEdit.value) {
      await updateActivity(editId.value, form.value)
      ElMessage.success('更新成功')
    } else {
      await createActivity(form.value)
      ElMessage.success('发布成功')
    }
    dialogVisible.value = false
    await loadActivities()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  } finally {
    submitLoading.value = false
  }
}

const handleDelete = (id) => {
  ElMessageBox.confirm('确定删除该活动吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      await deleteActivity(id)
      ElMessage.success('删除成功')
      await loadActivities()
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const handleCoverSuccess = (res) => {
  if (res && res.url) {
    form.value.coverImage = res.url
    ElMessage.success('上传成功')
  }
}
const beforeUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isImage) ElMessage.error('只能上传图片')
  if (!isLt2M) ElMessage.error('图片大小不超过2MB')
  return isImage && isLt2M
}

const resetForm = () => {
  form.value = {
    title: '', category: '', startTime: '', location: '', description: '',
    coverImage: '', participantCount: 0, status: 0, bonusType: '', bonusValue: null
  }
  formRef.value?.resetFields()
}

onMounted(() => {
  loadActivities()
})
</script>

<style scoped>
.activity-management {
  padding: 20px;
}
.page-title {
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 500;
}
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.category-tabs {
  display: flex;
  gap: 10px;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}
.activity-card {
  transition: transform 0.3s;
  overflow: hidden;
}
.activity-card:hover {
  transform: translateY(-5px);
}
.cover {
  width: 100%;
  height: 160px;
  object-fit: cover;
}
.card-content {
  padding: 12px;
}
.card-title {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
}
.card-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  height: 40px;
  overflow: hidden;
}
.card-info {
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
}
.card-info div {
  margin-bottom: 4px;
}
.card-footer {
  text-align: right;
  margin-top: 12px;
}
.cover-preview {
  margin-top: 8px;
}
</style>