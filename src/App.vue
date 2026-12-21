<template>
  <v-app :style="{backgroundColor: isDark?'#000000':'#F1F2F6'}">
    <router-view :key="demoVersion"/>
    <div v-if="demoMode" class="tally-demo-dock">
      <v-chip class="mr-2 font-weight-medium" color="primary" small text-color="white">
        <v-icon left x-small>mdi-flask-outline</v-icon>
        Demo 预览 · 本地存储
      </v-chip>
      <v-btn class="mr-1 rounded-lg" depressed x-small @click="togglePortal">
        {{ isAdminRoute ? "返回账本" : "管理后台" }}
      </v-btn>
      <v-btn class="rounded-lg" color="warning" depressed text x-small @click="handleResetDemo">
        重置数据
      </v-btn>
    </div>
  </v-app>
</template>

<script>
import { isDemoMode, resetDemoData, ensureDemoSession } from "@/demo/mockAdapter";

export default {
  name: "App",
  components: {},
  computed: {
    isDark: function () {
      return this.$vuetify.theme.dark;
    },
    isAdminRoute: function () {
      return this.$route && this.$route.path && this.$route.path.startsWith("/admin");
    }
  },
  data: function () {
    return {
      demoMode: isDemoMode(),
      demoVersion: 0
    };
  },
  methods: {
    togglePortal() {
      ensureDemoSession(this.$store);
      if (this.isAdminRoute) {
        this.$router.push({ name: "Home" });
      } else {
        this.$router.push({ name: "AdminHome" });
      }
    },
    handleResetDemo() {
      const seed = resetDemoData();
      this.$store.commit("setUserInfo", seed.currentUser);
      this.demoVersion += 1;
      this.$notify({
        title: "已重置 Demo 示例数据",
        message: "所有账单、账户与预算已恢复初始状态",
        type: "success",
        duration: 2000
      });
    }
  },
  mounted() {
    let config = this.$store.getters.getConfig;
    if (config && config.dark) {
      this.$vuetify.theme.dark = config.dark;
    }
  }
};
</script>

<style lang="scss">
.tally-demo-dock {
  position: fixed;
  left: 16px;
  bottom: 16px;
  z-index: 999;
  display: flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.88);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.14);
}
.theme--dark .tally-demo-dock {
  background: rgba(30, 30, 30, 0.88);
}
@media (max-width: 960px) {
  .tally-demo-dock {
    left: 10px;
    bottom: 66px;
    padding: 4px 8px;
  }
}
</style>