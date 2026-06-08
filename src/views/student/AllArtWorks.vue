<template>
  <div class="all-works">
    <div class="page-header">
      <el-button type="default" @click="goBack" :icon="ArrowLeft">返回</el-button>
      <h2 class="page-title">全部作品</h2>
    </div>
    <div class="works-grid" v-loading="loading">
      <div v-for="item in worksList" :key="item.id" class="work-card">
        <img :src="item.imageUrl" class="work-img" @error="handleImageError" />
        <div class="work-info">
          <div class="work-name">{{ item.workName }}</div>
          <div class="work-desc">{{ item.description }}</div>
          <div class="work-meta">
            <span>👤 {{ item.studentName }}</span>
            <span class="like-stat" @click="toggleLike(item.id)">
              <span v-if="item.liked">❤️</span>
              <span v-else>🤍</span>
              {{ item.likeCount || 0 }}
            </span>
            <span class="comment-stat" @click="openCommentDialog(item.id)">
              💬 {{ item.commentCount || 0 }}
            </span>
            <span>📅 {{ formatDate(item.createTime) }}</span>
          </div>
        </div>
      </div>
      <el-empty v-if="!loading && worksList.length === 0" description="暂无作品" />
    </div>
    <div class="pagination-container">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[6, 12, 24, 48]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 评论弹窗 -->
    <el-dialog title="评论" v-model="commentDialogVisible" width="500px" @close="closeCommentDialog">
      <div class="comment-list" v-loading="commentLoading">
        <div v-for="c in comments" :key="c.id" class="comment-item">
          <el-avatar :size="32" :src="c.studentAvatar" />
          <div class="comment-content">
            <div class="comment-user">{{ c.studentName }}</div>
            <div class="comment-text">{{ c.content }}</div>
            <div class="comment-time">{{ formatDate(c.createTime) }}</div>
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
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ArrowLeft } from '@element-plus/icons-vue'
import { getArtWorksPage, toggleLike as toggleLikeApi, getLikeStatus, addComment, getComments } from '@/api/student'

const router = useRouter()
const worksList = ref([])
const loading = ref(false)
const currentPage = ref(1)
const pageSize = ref(12)
const total = ref(0)

// 评论弹窗相关
const commentDialogVisible = ref(false)
const currentWorkId = ref(null)
const comments = ref([])
const commentLoading = ref(false)
const submitting = ref(false)
const newComment = ref('')

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return `${date.getFullYear()}-${date.getMonth()+1}-${date.getDate()}`
}

const handleImageError = (e) => {
  e.target.src = 'https://via.placeholder.com/300/180?text=No+Image'
}

// 加载作品列表（分页）
const loadWorks = async () => {
  loading.value = true
  try {
    const res = await getArtWorksPage(currentPage.value - 1, pageSize.value)
    worksList.value = res.content
    total.value = res.totalElements
    // 获取每个作品的点赞状态
    for (let work of worksList.value) {
      try {
        const status = await getLikeStatus(work.id)
        work.liked = status.liked
        work.likeCount = status.likeCount
      } catch (e) {
        console.error(e)
      }
    }
  } catch (error) {
    ElMessage.error('加载作品失败')
  } finally {
    loading.value = false
  }
}

// 点赞/取消点赞
const toggleLike = async (workId) => {
  try {
    const res = await toggleLikeApi(workId)
    const work = worksList.value.find(w => w.id === workId)
    if (work) {
      work.liked = res.liked
      work.likeCount = res.likeCount
    }
    ElMessage.success(res.liked ? '点赞成功' : '取消点赞')
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '操作失败')
  }
}

// 打开评论弹窗
const openCommentDialog = async (workId) => {
  currentWorkId.value = workId
  commentDialogVisible.value = true
  await loadComments()
}

// 加载评论列表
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

// 提交评论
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

const handleSizeChange = (size) => {
  pageSize.value = size
  currentPage.value = 1
  loadWorks()
}

const handleCurrentChange = (page) => {
  currentPage.value = page
  loadWorks()
}

const goBack = () => {
  router.push('/student/five-report/aesthetic')
}

onMounted(() => {
  loadWorks()
})
</script>

<style scoped>
/* 样式保持不变（与之前相同） */
.all-works {
  padding: 20px;
}
.page-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}
.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 500;
}
.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}
.work-card {
  border: 1px solid #ebeef5;
  border-radius: 8px;
  overflow: hidden;
  transition: transform 0.3s;
  background: #fff;
}
.work-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 2px 12px 0 rgba(0,0,0,0.1);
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
  font-size: 16px;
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
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  gap: 8px;
}
.like-stat, .comment-stat {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.like-stat:hover, .comment-stat:hover {
  color: #E6A23C;
}
.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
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