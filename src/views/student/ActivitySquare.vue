<template>
  <div class="activity-square">
    <h2 class="page-title">活动广场</h2>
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

    <div class="card-grid" v-loading="loading">
      <el-card
        v-for="item in activityList"
        :key="item.id"
        :id="`activity-${item.id}`"
        class="activity-card"
        shadow="hover"
      >
        <img :src="item.coverImage" class="cover" @error="handleImageError" />
        <div class="card-content">
          <div class="card-title">{{ item.title }}</div>
          <div class="card-desc">{{ item.description }}</div>
          <div class="card-info">
            <div>📍 {{ item.location }}</div>
            <div>⏰ {{ item.startTime }}</div>
            <div>👥 已报名：{{ item.currentParticipants }} / {{ item.participantCount }}</div>
            <div v-if="item.bonusType && item.bonusValue">
              🎁 加分：{{ formatBonusType(item.bonusType) }} +{{ item.bonusValue }}
            </div>
          </div>
          <div class="card-footer">
            <el-button
              v-if="!item.registered"
              type="primary"
              size="small"
              @click="handleRegister(item.id)"
              :disabled="item.currentParticipants >= item.participantCount"
            >
              {{ item.currentParticipants >= item.participantCount ? '已满' : '报名' }}
            </el-button>
            <el-button v-else type="danger" size="small" plain @click="handleCancel(item.id)">
              取消报名
            </el-button>
          </div>
        </div>
      </el-card>
      <el-empty v-if="!loading && activityList.length === 0" description="暂无活动" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getActivities, registerActivity, cancelActivity } from '@/api/student'

const route = useRoute()
const router = useRouter()

const categories = [
  { label: '学术拓展', value: '学术拓展' },
  { label: '体育健康', value: '体育健康' },
  { label: '艺术审美', value: '艺术审美' },
  { label: '实践劳动', value: '实践劳动' },
  { label: '文化教育', value: '文化教育' }
]
const activeCategory = ref('学术拓展')
const activityList = ref([])
const loading = ref(false)

const formatBonusType = (type) => {
  const map = {
    moral: '德育', intellectual: '智育', physical: '体育',
    aesthetic: '美育', labor: '劳育'
  }
  return map[type] || type
}

const handleImageError = (e) => {
  e.target.src = 'https://via.placeholder.com/300/200?text=Image+Not+Found'
}

const loadActivities = async () => {
  loading.value = true
  try {
    const res = await getActivities(activeCategory.value)
    activityList.value = res
  } catch (error) {
    ElMessage.error('加载活动失败')
  } finally {
    loading.value = false
  }
}

const changeCategory = async (cat) => {
  activeCategory.value = cat
  await loadActivities()
  // 清除路由参数中的 activityId，避免重复滚动
  router.replace({ query: { category: cat } })
}

const handleRegister = async (activityId) => {
  try {
    const res = await registerActivity(activityId)
    ElMessage.success(res.message || '报名成功')
    await loadActivities()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '报名失败')
  }
}

const handleCancel = async (activityId) => {
  try {
    const res = await cancelActivity(activityId)
    ElMessage.success(res.message || '取消成功')
    await loadActivities()
  } catch (error) {
    ElMessage.error(error.response?.data?.error || '取消失败')
  }
}

onMounted(async () => {
  // 处理路由参数，预置分类
  const queryCategory = route.query.category
  if (queryCategory && categories.some(c => c.label === queryCategory)) {
    activeCategory.value = queryCategory
  }
  await loadActivities()

  // 处理滚动定位和高亮
  const activityId = route.query.activityId
  if (activityId) {
    setTimeout(() => {
      const element = document.getElementById(`activity-${activityId}`)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        element.style.transition = 'background 0.5s'
        element.style.backgroundColor = '#f0f9ff'
        setTimeout(() => {
          element.style.backgroundColor = ''
        }, 2000)
      } else {
        ElMessage.warning('未找到该活动，可能已删除')
      }
    }, 500)
  }
})
</script>

<style scoped>
.activity-square {
  padding: 20px;
}
.page-title {
  margin-bottom: 20px;
  font-size: 24px;
  font-weight: 500;
}
.category-tabs {
  margin-bottom: 20px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}
.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}
.activity-card {
  overflow: hidden;
  transition: transform 0.3s;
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
}
</style>