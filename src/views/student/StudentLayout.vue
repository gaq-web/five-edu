<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="aside">
      <div class="logo">高校五育融合综合管理平台</div>
      <el-menu
        :default-active="activeMenu"
        class="menu"
        router
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409EFF"
      >
        <el-menu-item index="/student/home">
          <el-icon><House /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <!-- 五育报告 - 可折叠菜单 -->
        <el-sub-menu index="/student/five-report">
          <template #title>
            <el-icon><PieChart /></el-icon>
            <span>五育报告</span>
          </template>
          <el-menu-item index="/student/five-report/moral">德育</el-menu-item>
          <el-menu-item index="/student/five-report/intellectual"
            >智育</el-menu-item
          >
          <el-menu-item index="/student/five-report/physical"
            >体育</el-menu-item
          >
          <el-menu-item index="/student/five-report/aesthetic"
            >美育</el-menu-item
          >
          <el-menu-item index="/student/five-report/labor">劳育</el-menu-item>
        </el-sub-menu>
        <el-menu-item index="/student/my-works">
          <el-icon><Picture /></el-icon>
          <span>我的作品</span>
        </el-menu-item>
        <el-menu-item index="/student/credit-score">
          <el-icon><Medal /></el-icon>
          <span>信用分</span>
        </el-menu-item>
        <el-menu-item index="/student/growth-profile">
          <el-icon><User /></el-icon>
          <span>成长画像</span>
        </el-menu-item>
        <el-menu-item index="/student/activity-square">
          <el-icon><Stamp /></el-icon>
          <span>活动广场</span>
        </el-menu-item>
        <el-menu-item index="/student/smart-schedule">
          <el-icon><Calendar /></el-icon>
          <span>智能课表</span>
        </el-menu-item>
        <el-menu-item index="/student/notifications">
          <el-icon><Bell /></el-icon>
          <span>消息通知</span>
        </el-menu-item>
        <el-menu-item index="/student/profile">
          <el-icon><Setting /></el-icon>
          <span>个人中心</span>
        </el-menu-item>
      </el-menu>
      <div class="logout-btn" @click="logout">
        <el-icon><SwitchButton /></el-icon>
        <span>退出登录</span>
      </div>
    </el-aside>
    <el-container>
      <el-header class="header">
        <div class="welcome">欢迎，{{ userStore.userInfo?.name }}</div>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useUserStore } from "@/stores/user";
import { ElMessage } from "element-plus";
import {
  House,
  PieChart,
  Medal,
  User,
  Stamp,
  Calendar,
  Bell,
  Setting,
  SwitchButton,
  Picture
} from "@element-plus/icons-vue";

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();

const activeMenu = computed(() => route.path);

const logout = () => {
  userStore.logout();
  router.push("/login");
  ElMessage.success("已退出登录");
};
</script>

<style scoped>
.layout-container {
  height: 100vh;
}
.aside {
  background-color: #304156;
  display: flex;
  flex-direction: column;
}
.logo {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: white;
  font-size: 18px;
  font-weight: bold;
  background-color: #263445;
}
.menu {
  flex: 1;
  border-right: none;
}
.logout-btn {
  height: 60px;
  line-height: 60px;
  text-align: center;
  color: #bfcbd9;
  cursor: pointer;
  border-top: 1px solid #263445;
}
.logout-btn:hover {
  color: #409eff;
}
.header {
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 20px;
}
.welcome {
  font-size: 16px;
  color: #333;
}
.main {
  background-color: #f0f2f5;
  padding: 20px;
}
</style>