<template>
  <div class="aesthetic-report">
    <div class="grid-container">
      <!-- 左侧：分数构成 -->
      <el-card class="score-card" shadow="hover">
        <template #header>📊 分数构成</template>
        <div class="card-content">
          <div class="score-item"><span>艺术课程成绩</span><el-progress :percentage="85" :stroke-width="8" color="#67C23A" /></div>
          <div class="score-item"><span>文艺活动参与</span><el-progress :percentage="70" :stroke-width="8" color="#409EFF" /></div>
          <div class="score-item"><span>审美素养测评</span><el-progress :percentage="92" :stroke-width="8" color="#E6A23C" /></div>
          <div class="score-item"><span>作品创作成果</span><el-progress :percentage="78" :stroke-width="8" color="#F56C6C" /></div>
          <div class="total-score">综合评分：<strong>82.5</strong> 分</div>
        </div>
      </el-card>

      <!-- 中间：作品广场 -->
      <el-card class="works-card" shadow="hover">
        <template #header>
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span>🎨 作品广场</span>
            <el-button type="primary" link @click="goToAllWorks">更多作品 →</el-button>
          </div>
        </template>
        <div v-loading="loading" class="works-grid">
          <div v-for="item in worksList" :key="item.id" class="work-item">
            <img :src="item.imageUrl" class="work-img" @error="handleImageError" />
            <div class="work-title">{{ item.workName }}</div>
            <div class="work-author">{{ item.studentName }}</div>
            <div class="work-stats">
              <span class="stat" @click="toggleLike(item.id)">
                <span v-if="item.liked">❤️</span>
                <span v-else>🤍</span>
                {{ item.likeCount || 0 }}
              </span>
              <span class="stat" @click="openCommentDialog(item.id)">
                💬 {{ item.commentCount || 0 }}
              </span>
            </div>
          </div>
          <el-empty v-if="!loading && worksList.length === 0" description="暂无作品，快来上传吧" />
        </div>
        <div class="works-footer">
          <el-button type="primary" plain size="small" @click="goToUpload">上传我的作品</el-button>
        </div>
      </el-card>

      <!-- 右侧：智能推荐 -->
      <el-card class="recommend-card" shadow="hover">
        <template #header>✨ 智能推荐</template>
        <div v-loading="recommendLoading" class="recommend-list">
          <div v-for="item in recommendList" :key="item.id" class="recommend-item">
            <div class="recommend-title">{{ item.title }}</div>
            <div class="recommend-desc">📍 {{ item.location }} &nbsp;|&nbsp; ⏰ {{ item.startTime }}</div>
            <div class="recommend-status">剩余名额：{{ item.participantCount - item.currentParticipants }}</div>
            <div class="recommend-bonus" v-if="item.bonusValue">🎁 分值：+{{ item.bonusValue }}</div>
            <div style="margin-top: 8px;">
              <el-button type="primary" size="small" @click.stop="goToActivity(item)">去看看</el-button>
            </div>
          </div>
          <el-empty v-if="!recommendLoading && recommendList.length === 0" description="暂无推荐活动" />
        </div>
      </el-card>
    </div>

    <!-- 评论弹窗 -->
    <el-dialog title="评论" v-model="commentDialogVisible" width="550px" @close="closeCommentDialog">
      <div class="comment-list" v-loading="commentLoading">
        <div v-for="c in comments" :key="c.id" class="comment-item">
          <el-avatar :size="32" :src="c.studentAvatar" />
          <div class="comment-content">
            <div class="comment-user">{{ c.studentName }}</div>
            <div class="comment-text">{{ c.content }}</div>
            <div class="comment-time">{{ formatDate(c.createTime) }}</div>
          </div>
          <div class="comment-actions" v-if="c.studentUsername === currentUser.username">
            <el-button type="danger" size="small" text @click="handleDeleteComment(c.id)">删除</el-button>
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
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { ElMessage, ElMessageBox } from "element-plus";
import { useUserStore } from '@/stores/user';
import {
  getArtWorksPage,
  toggleLike as toggleLikeApi,
  getLikeStatus,
  addComment,
  getComments,
  getSmartRecommendations,
  deleteComment
} from "@/api/student";

const router = useRouter();
const userStore = useUserStore();
const currentUser = computed(() => ({
  username: userStore.userInfo?.username
}));

const worksList = ref([]);
const loading = ref(false);

// 智能推荐相关
const recommendList = ref([]);
const recommendLoading = ref(false);

// 评论弹窗相关
const commentDialogVisible = ref(false);
const currentWorkId = ref(null);
const comments = ref([]);
const commentLoading = ref(false);
const submitting = ref(false);
const newComment = ref("");

const handleImageError = (e) => {
  e.target.src = "https://via.placeholder.com/200/150?text=No+Image";
};

// 加载作品列表
const loadWorks = async () => {
  loading.value = true;
  try {
    const res = await getArtWorksPage(0, 6);
    worksList.value = res.content;
    for (let work of worksList.value) {
      try {
        const status = await getLikeStatus(work.id);
        work.liked = status.liked;
        work.likeCount = status.likeCount;
      } catch (e) {
        console.error(e);
      }
    }
  } catch (error) {
    ElMessage.error("加载作品失败");
  } finally {
    loading.value = false;
  }
};

// 加载智能推荐
const loadRecommendations = async () => {
  recommendLoading.value = true;
  try {
    const res = await getSmartRecommendations();
    recommendList.value = res;
  } catch (error) {
    ElMessage.error("加载推荐活动失败");
  } finally {
    recommendLoading.value = false;
  }
};

// 点赞/取消点赞
const toggleLike = async (workId) => {
  try {
    const res = await toggleLikeApi(workId);
    const work = worksList.value.find((w) => w.id === workId);
    if (work) {
      work.liked = res.liked;
      work.likeCount = res.likeCount;
    }
    ElMessage.success(res.liked ? "点赞成功" : "取消点赞");
  } catch (error) {
    ElMessage.error(error.response?.data?.error || "操作失败");
  }
};

// 打开评论弹窗
const openCommentDialog = async (workId) => {
  currentWorkId.value = workId;
  commentDialogVisible.value = true;
  await loadComments();
};

// 加载评论列表
const loadComments = async () => {
  commentLoading.value = true;
  try {
    const res = await getComments(currentWorkId.value, 0, 20);
    comments.value = res.content;
  } catch (error) {
    ElMessage.error("加载评论失败");
  } finally {
    commentLoading.value = false;
  }
};

// 提交评论
const submitComment = async () => {
  if (!newComment.value.trim()) {
    ElMessage.warning("请输入评论内容");
    return;
  }
  submitting.value = true;
  try {
    const res = await addComment(currentWorkId.value, newComment.value);
    comments.value.unshift(res);
    newComment.value = "";
    const work = worksList.value.find((w) => w.id === currentWorkId.value);
    if (work) work.commentCount = (work.commentCount || 0) + 1;
    ElMessage.success("评论成功");
  } catch (error) {
    ElMessage.error(error.response?.data?.error || "评论失败");
  } finally {
    submitting.value = false;
  }
};

// 删除评论（带确认提示框）
const handleDeleteComment = (commentId) => {
  ElMessageBox.confirm('确定删除该评论吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await deleteComment(commentId);
      ElMessage.success('删除成功');
      await loadComments();  // 刷新评论列表
      const work = worksList.value.find(w => w.id === currentWorkId.value);
      if (work) work.commentCount = (work.commentCount || 0) - 1;
    } catch (error) {
      ElMessage.error(error.response?.data?.error || '删除失败');
    }
  }).catch(() => {});
};

const closeCommentDialog = () => {
  commentDialogVisible.value = false;
  newComment.value = "";
  comments.value = [];
};

const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:${date.getMinutes()}`;
};

const goToAllWorks = () => {
  router.push("/student/art-works");
};

const goToUpload = () => {
  router.push("/student/my-works");
};

// 分类映射（英文转中文）
const categoryMap = {
  academic: "学术拓展",
  sports: "体育健康",
  art: "艺术审美",
  labor: "实践劳动",
  cultural: "文化教育"
};

const goToActivity = (item) => {
  const category = categoryMap[item.category] || "艺术审美";
  router.push({
    path: "/student/activity-square",
    query: { category: category, activityId: item.id }
  });
};

onMounted(() => {
  loadWorks();
  loadRecommendations();
});
</script>

<style scoped>
.aesthetic-report {
  padding: 10px;
}
.grid-container {
  display: grid;
  grid-template-columns: 1fr 3fr 1fr;
  gap: 20px;
  align-items: stretch;
}
.score-card,
.works-card,
.recommend-card {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.card-content {
  flex: 1;
}
.score-item {
  margin-bottom: 20px;
}
.score-item span {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
}
.total-score {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
  font-size: 16px;
  text-align: center;
  color: #409eff;
}
.works-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}
.work-item {
  text-align: center;
}
.work-img {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
}
.work-title {
  font-size: 14px;
  font-weight: bold;
  margin-top: 8px;
}
.work-author {
  font-size: 12px;
  color: #999;
}
.work-stats {
  display: flex;
  justify-content: center;
  gap: 20px;
  margin-top: 8px;
  font-size: 14px;
  color: #409eff;
}
.stat {
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}
.stat:hover {
  color: #e6a23c;
}
.works-footer {
  text-align: center;
}
.recommend-list {
  margin-bottom: 20px;
}
.recommend-item {
  padding: 12px 0;
  border-bottom: 1px solid #f0f0f0;
}
.recommend-title {
  font-size: 14px;
  font-weight: bold;
  margin-bottom: 5px;
}
.recommend-desc {
  font-size: 12px;
  color: #999;
}
.recommend-status {
  font-size: 12px;
  color: #f56c6c;
  margin-top: 4px;
}
.recommend-bonus {
  font-size: 12px;
  color: #e6a23c;
  margin-top: 4px;
}
.comment-list {
  max-height: 400px;
  overflow-y: auto;
}
.comment-item {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: flex-start;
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
.comment-actions {
  flex-shrink: 0;
  margin-left: 8px;
}
.comment-input {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}
@media (max-width: 900px) {
  .grid-container {
    grid-template-columns: 1fr;
  }
}
</style>