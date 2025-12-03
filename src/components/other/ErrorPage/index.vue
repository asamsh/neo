<template>
  <div class="error-page">
    <div class="error-content">
      <h1 class="error-title">{{ title }}</h1>
      <p class="error-message">{{ message }}</p>
      <div class="error-actions">
        <button @click="reload" class="btn btn-primary">重新加载</button>
        <button @click="goBack" class="btn btn-secondary">返回</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  title?: string;
  message?: string;
}

const props = withDefaults(defineProps<Props>(), {
  title: '应用启动失败',
  message: '未知错误'
});

const reload = () => {
  location.reload();
};

const goBack = () => {
  window.history.back();
};
</script>

<style scoped>
.error-page {
  padding: 20px;
  color: white;
  background: #141414;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  font-family: Arial, sans-serif;
}

.error-content {
  text-align: center;
  max-width: 500px;
}

.error-title {
  color: #203DFD;
  margin-bottom: 20px;
  font-size: 24px;
}

.error-message {
  margin-bottom: 30px;
  opacity: 0.8;
  line-height: 1.5;
  word-break: break-word;
}

.error-actions {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #203DFD;
  color: white;
}

.btn-primary:hover {
  background: #1a32d1;
  transform: translateY(-1px);
}

.btn-secondary {
  background: #666;
  color: white;
}

.btn-secondary:hover {
  background: #555;
  transform: translateY(-1px);
}

@media (max-width: 480px) {
  .error-actions {
    flex-direction: column;
    align-items: center;
  }

  .btn {
    width: 200px;
  }
}
</style>