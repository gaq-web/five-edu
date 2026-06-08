<template>
  <el-card>
    <h2>活动发布</h2>
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      style="max-width: 600px"
    >
      <el-form-item label="活动名称" prop="title">
        <el-input v-model="form.title" placeholder="请输入活动名称" />
      </el-form-item>

      <el-form-item label="活动类型" prop="category">
        <el-select v-model="form.category" placeholder="请选择类型">
          <el-option label="学术拓展" value="academic" />
          <el-option label="文化教育" value="cultural" />
          <el-option label="体育健康" value="sports" />
          <el-option label="艺术审美" value="art" />
          <el-option label="实践劳动" value="labor" />
        </el-select>
      </el-form-item>

      <el-form-item label="活动时间" prop="startTime">
        <el-date-picker
          v-model="form.startTime"
          type="datetime"
          placeholder="选择日期时间"
          value-format="YYYY-MM-DD HH:mm:ss"
        />
      </el-form-item>

      <el-form-item label="活动地点" prop="location">
        <el-input v-model="form.location" placeholder="请输入活动地点" />
      </el-form-item>

      <el-form-item label="活动描述" prop="description">
        <el-input
          type="textarea"
          v-model="form.description"
          rows="4"
          placeholder="请输入活动描述"
        />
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
        <div v-if="form.coverImage" class="cover-preview">
          <img :src="form.coverImage" width="100" />
        </div>
      </el-form-item>

      <el-form-item label="参与人数" prop="participantCount">
        <el-input-number v-model="form.participantCount" :min="0" />
      </el-form-item>

      <el-form-item label="活动状态" prop="status">
        <el-select v-model="form.status" placeholder="请选择状态">
          <el-option label="未开始" :value="0" />
          <el-option label="进行中" :value="1" />
          <el-option label="已结束" :value="2" />
        </el-select>
      </el-form-item>

      <!-- 新增字段 -->
      <el-form-item label="加分类型" prop="bonusType">
        <el-select
          v-model="form.bonusType"
          placeholder="请选择加分类型"
          clearable>
          <el-option label="德育分" value="moral" />
          <el-option label="智育分" value="intellectual" />
          <el-option label="体育分" value="physical" />
          <el-option label="美育分" value="aesthetic" />
          <el-option label="劳育分" value="labor" />
        </el-select>
      </el-form-item>

      <el-form-item label="分值" prop="bonusValue">
        <el-select v-model="form.bonusValue" placeholder="请选择分值" clearable>
          <el-option label="+1" :value="1" />
          <el-option label="+2" :value="2" />
          <el-option label="+3" :value="3" />
          <el-option label="+5" :value="5" />
          <el-option label="+10" :value="10" />
          <el-option label="+15" :value="15" />
          <el-option label="+20" :value="20" />
        </el-select>
      </el-form-item>

      <el-form-item>
        <el-button type="primary" :loading="loading" @click="submit"
          >发布活动</el-button
        >
        <el-button @click="resetForm">重置</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { createActivity } from "@/api/teacher";

const formRef = ref(null);
const loading = ref(false);
const uploadHeaders = {
  Authorization: `Bearer ${localStorage.getItem("token")}`,
};

const form = reactive({
  title: "",
  category: "",
  startTime: "",
  location: "",
  description: "",
  coverImage: "",
  participantCount: 0,
  status: 0,
  bonusType: "",
  bonusValue: null,
});

const rules = {
  title: [{ required: true, message: "请输入活动名称", trigger: "blur" }],
  category: [{ required: true, message: "请选择活动类型", trigger: "change" }],
  startTime: [{ required: true, message: "请选择活动时间", trigger: "change" }],
  location: [{ required: true, message: "请输入活动地点", trigger: "blur" }],
  description: [{ required: true, message: "请输入活动描述", trigger: "blur" }],
  // 加分类型和分值可选，不设必填规则
};

const handleCoverSuccess = (res) => {
  if (res && res.url) {
    form.coverImage = res.url;
    ElMessage.success("上传成功");
  } else {
    ElMessage.error("上传失败");
  }
};

const beforeUpload = (file) => {
  const isImage = file.type.startsWith("image/");
  const isLt2M = file.size / 1024 / 1024 < 2;
  if (!isImage) {
    ElMessage.error("只能上传图片文件");
    return false;
  }
  if (!isLt2M) {
    ElMessage.error("图片大小不能超过 2MB");
    return false;
  }
  return true;
};

const submit = async () => {
  await formRef.value.validate();
  loading.value = true;
  try {
    await createActivity(form);
    ElMessage.success("活动发布成功");
    resetForm();
  } catch (error) {
    ElMessage.error(error.response?.data?.error || "发布失败，请重试");
  } finally {
    loading.value = false;
  }
};

const resetForm = () => {
  formRef.value.resetFields();
  form.coverImage = "";
  form.participantCount = 0;
  form.status = 0;
  form.bonusType = "";
  form.bonusValue = null;
};
</script>

<style scoped>
.cover-preview {
  margin-top: 10px;
}
</style>