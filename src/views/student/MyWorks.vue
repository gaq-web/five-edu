<template>
  <div class="my-works">
    <h2 class="page-title">我的作品</h2>
    <el-button type="primary" @click="openCreateDialog" style="margin-bottom: 20px">+ 新建作品</el-button>
    <div class="works-grid" v-loading="loading">
      <el-card v-for="item in worksList" :key="item.id" class="work-card" shadow="hover">
        <img :src="item.imageUrl" class="work-img" @error="handleImageError" />
        <div class="work-info">
          <div class="work-name">{{ item.workName }}</div>
          <div class="work-desc">{{ item.description }}</div>
          <div class="work-meta">
            <span>❤️ {{ item.likeCount || 0 }}</span>
            <span class="comment-stat" @click="openCommentDialog(item.id)">
              💬 {{ item.commentCount || 0 }}
            </span>
            <span>📅 {{ formatDate(item.createTime) }}</span>
            <span>{{ item.isPublished ? '🌍 已发布' : '📝 未发布' }}</span>
          </div>
          <div class="work-actions">
            <el-button size="small" @click="openEditDialog(item)">编辑</el-button>
            <el-button size="small" type="success" @click="handlePublish(item.id)" :disabled="item.isPublished">发布</el-button>
            <el-button size="small" type="warning" @click="handleUnpublish(item.id)" :disabled="!item.isPublished">取消发布</el-button>
            <el-button size="small" type="danger" @click="handleDelete(item.id)">删除</el-button>
          </div>
        </div>
      </el-card>
      <el-empty v-if="!loading && worksList.length === 0" description="暂无作品，点击上方按钮创建" />
    </div>

    <!-- 新增/编辑对话框 -->
    <el-dialog :title="dialogTitle" v-model="dialogVisible" width="500px" @close="resetForm">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="作品名" prop="workName">
          <el-input v-model="form.workName" />
        </el-form-item>
        <el-form-item label="作品描述" prop="description">
          <el-input type="textarea" v-model="form.description" rows="3" />
        </el-form-item>
        <el-form-item label="作品图片" prop="imageUrl">
          <el-upload
            action="/api/upload/image"
            :headers="uploadHeaders"
            :on-success="handleImageSuccess"
            :before-upload="beforeImageUpload"
            :show-file-list="false"
          >
            <el-button size="small">上传图片</el-button>
          </el-upload>
          <div v-if="form.imageUrl" class="image-preview"><img :src="form.imageUrl" width="80" /></div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">{{ isEdit ? '更新' : '创建' }}</el-button>
      </template>
    </el-dialog>

    <!-- 评论弹窗 -->
    <el-dialog title="评论" v-model="commentDialogVisible" width="500px" @close="closeCommentDialog">
      <div class="comment-list" v-loading="commentLoading">
        <div v-for="c in comments" :key="c.id" class="comment-item">
          <el-avatar :size="32" :src="c.studentAvatar" />
          <div class="comment-content">
            <div class="comment-user">{{ c.studentName }}</div>
            <div class="comment-text">{{ c.content }}</div>
            <div class="comment-time">{{ formatDateTime(c.createTime) }}</div>
          </div>
        </div>
        <el-empty v-if="!commentLoading && comments.length === 0" description="暂无评论，抢沙发" />
      </div>
      <div class="comment-input">
        <el-input v-model="newComment" placeholder="输入评论..." />
        <el-button type="primary" @click="submitComment" :loading="submitting">发送</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getMyArtWorks, createArtWork, updateArtWork, publishArtWork, unpublishArtWork, deleteArtWork, getComments, addComment } from '@/api/student'

const worksList = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const currentId = ref(null)
const formRef = ref(null)
const uploadHeaders = { Authorization: `Bearer ${localStorage.getItem('token')}` }

// 评论弹窗相关
const commentDialogVisible = ref(false)
const currentWorkId = ref(null)
const comments = ref([])
const commentLoading = ref(false)
const submitting = ref(false)
const newComment = ref('')

const form = reactive({
  workName: '',
  description: '',
  imageUrl: ''
})

const rules = {
  workName: [{ required: true, message: '请输入作品名', trigger: 'blur' }],
  description: [{ required: true, message: '请输入作品描述', trigger: 'blur' }],
  imageUrl: [{ required: true, message: '请上传作品图片', trigger: 'change' }]
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`
}

const formatDateTime = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`
}

const handleImageError = (e) => {
  e.target.src = 'https://via.placeholder.com/300/180?text=No+Image'
}

const loadWorks = async () => {
  loading.value = true
  try {
    worksList.value = await getMyArtWorks()
  } catch (error) {
    ElMessage.error('加载作品失败')
  } finally {
    loading.value = false
  }
}

const openCreateDialog = () => {
  isEdit.value = false
  dialogTitle.value = '新建作品'
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (item) => {
  isEdit.value = true
  currentId.value = item.id
  dialogTitle.value = '编辑作品'
  form.workName = item.workName
  form.description = item.description
  form.imageUrl = item.imageUrl
  dialogVisible.value = true
}

const handleImageSuccess = (res) => {
  if (res && res.url) {
    form.imageUrl = res.url
    ElMessage.success('上传成功')
  } else {
    ElMessage.error('上传失败')
  }
}

const beforeImageUpload = (file) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2
  if (!isImage) {
    ElMessage.error('只能上传图片文件')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB')
    return false
  }
  return true
}

const submitForm = async () => {
  await formRef.value.validate()
  try {
    if (isEdit.value) {
      await updateArtWork(currentId.value, {
        workName: form.workName,
        description: form.description,
        imageUrl: form.imageUrl
      })
      ElMessage.success('更新成功')
    } else {
      await createArtWork({
        workName: form.workName,
        description: form.description,
        imageUrl: form.imageUrl
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    await loadWorks()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

const handlePublish = (id) => {
  ElMessageBox.confirm('确定将该作品发布到作品广场吗？', '提示', { type: 'info' }).then(async () => {
    try {
      await publishArtWork(id)
      ElMessage.success('发布成功')
      await loadWorks()
    } catch (error) {
      ElMessage.error(error.response?.data?.error || '发布失败')
    }
  })
}

const handleUnpublish = (id) => {
  ElMessageBox.confirm('确定取消发布该作品吗？取消后将从作品广场隐藏。', '提示', { type: 'warning' }).then(async () => {
    try {
      await unpublishArtWork(id)
      ElMessage.success('取消发布成功')
      await loadWorks()
    } catch (error) {
      ElMessage.error(error.response?.data?.error || '取消发布失败')
    }
  })
}

const handleDelete = (id) => {
  ElMessageBox.confirm('确定删除该作品吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      await deleteArtWork(id)
      ElMessage.success('删除成功')
      await loadWorks()
    } catch (error) {
      ElMessage.error(error.response?.data?.error || '删除失败')
    }
  })
}

const resetForm = () => {
  form.workName = ''
  form.description = ''
  form.imageUrl = ''
  if (formRef.value) formRef.value.resetFields()
}

// 评论相关方法
const openCommentDialog = async (workId) => {
  currentWorkId.value = workId
  commentDialogVisible.value = true
  await loadComments()
}

const loadComments = async () => {
  commentLoading.value = true
  try {
    const res = await getComments(currentWorkId.value, 0, 20)
    comments.value = res.content
  } catch (error) {
    ElMessage.error('加载评论失败')
  } finally {
    commentLoading.value = false
  }
}

const submitComment = async () => {
  if (!newComment.value.trim()) {
    ElMessage.warning('请输入评论内容')
    return
  }
  submitting.value = true
  try {
    const res = await addComment(currentWorkId.value, newComment.value)
    comments.value.unshift(res)
    newComment.value = ''
    // 更新作品卡片上的评论数
    const work = worksList.value.find(w => w.id === currentWorkId.value)
    if (work) work.commentCount = (work.commentCount || 0) + 1
    ElMessage.success('评论成功')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '评论失败')
  } finally {
    submitting.value = false
  }
}

const closeCommentDialog = () => {
  commentDialogVisible.value = false
  newComment.value = ''
  comments.value = []
}

onMounted(() => {
  loadWorks()
})
</script>

<style scoped>
/* 样式与之前相同，仅添加评论相关样式 */
.my-works {
  padding: 20px;
}
.page-title {
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 500;
}
.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}
.work-card {
  overflow: hidden;
  transition: transform 0.3s;
}
.work-card:hover {
  transform: translateY(-5px);
}
.work-img {
  width: 100%;
  height: 180px;
  object-fit: cover;
}
.work-info {
  padding: 12px;
}
.work-name {
  font-size: 18px;
  font-weight: bold;
  margin-bottom: 8px;
}
.work-desc {
  font-size: 14px;
  color: #666;
  margin-bottom: 12px;
  height: 40px;
  overflow: hidden;
}
.work-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: space-between;
  font-size: 13px;
  color: #999;
  margin-bottom: 12px;
}
.comment-stat {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.comment-stat:hover {
  color: #409EFF;
}
.work-actions {
  text-align: right;
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}
.image-preview {
  margin-top: 10px;
}
.comment-list {
  max-height: 400px;
  overflow-y: auto;
}
.comment-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.comment-content {
  flex: 1;
  background: #f5f7fa;
  padding: 8px 12px;
  border-radius: 8px;
}
.comment-user {
  font-weight: bold;
  font-size: 14px;
  margin-bottom: 4px;
}
.comment-text {
  font-size: 14px;
  color: #333;
}
.comment-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
.comment-input {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
</style>