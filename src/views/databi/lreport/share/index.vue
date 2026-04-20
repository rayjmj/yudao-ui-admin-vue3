<template>
  <div class="share-preview-page">
    <!-- 过期提示 -->
    <div v-if="state === 'expired'" class="share-state">
      <el-result icon="warning" title="链接已过期" sub-title="该分享链接已超过有效期，请联系报表所有者重新分享" />
    </div>

    <!-- 无效链接 -->
    <div v-else-if="state === 'notfound'" class="share-state">
      <el-result icon="error" title="链接无效" sub-title="该分享链接不存在或已被删除" />
    </div>

    <!-- 密码验证 -->
    <div v-else-if="state === 'password'" class="share-state">
      <div class="password-card">
        <el-icon class="lock-icon"><Lock /></el-icon>
        <div class="report-title">{{ reportName }}</div>
        <div class="password-hint">该报表已设置访问密码</div>
        <el-input
          v-model="password"
          placeholder="请输入访问密码"
          show-password
          class="password-input"
          @keyup.enter="verifyPassword"
        />
        <el-button type="primary" :loading="verifying" class="verify-btn" @click="verifyPassword">
          访问报表
        </el-button>
        <div v-if="passwordError" class="password-error">{{ passwordError }}</div>
      </div>
    </div>

    <!-- 加载中 -->
    <div v-else-if="state === 'loading'" class="share-state">
      <el-icon class="is-loading" :size="36"><Loading /></el-icon>
      <p>加载中...</p>
    </div>

    <!-- 报表预览 -->
    <template v-else-if="state === 'ready'">
      <!-- 顶部栏 -->
      <div class="share-header">
        <div class="share-header-title">
          <el-icon><Document /></el-icon>
          <span>{{ reportName }}</span>
        </div>
        <div class="share-header-actions">
          <el-tooltip content="导出 PDF">
            <el-button link :icon="Download" @click="previewEl?.exportPDF()">PDF</el-button>
          </el-tooltip>
          <el-tooltip content="导出 Excel">
            <el-button link :icon="Download" @click="previewEl?.exportExcel()">Excel</el-button>
          </el-tooltip>
        </div>
      </div>

      <!-- 报表内容 -->
      <div class="share-body">
        <luck-preview
          ref="previewEl"
          :report-path="reportPath"
          :params="paramsStr"
          locale="zh"
          style="width: 100%; height: 100%"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Lock, Loading, Document, Download } from '@element-plus/icons-vue'
import { LreportShareApi } from '@/api/databi/lreportShare'
import { loadLuckReport } from '@/plugins/luckReport'

type State = 'loading' | 'password' | 'ready' | 'expired' | 'notfound'

const route = useRoute()
const token = route.params.token as string

const state = ref<State>('loading')
const reportName = ref('')
const reportPath = ref('')
const fixedParams = ref<Record<string, any>>({})
const password = ref('')
const passwordError = ref('')
const verifying = ref(false)
const previewEl = ref<any>(null)

const paramsStr = computed(() =>
  Object.keys(fixedParams.value).length ? JSON.stringify(fixedParams.value) : ''
)

onMounted(async () => {
  await loadLuckReport()
  await fetchShareInfo()
})

async function fetchShareInfo() {
  try {
    const info = await LreportShareApi.getShareInfo(token)
    if (info.expired) {
      state.value = 'expired'
      return
    }
    reportName.value = info.reportName || ''
    if (info.requirePassword) {
      state.value = 'password'
    } else {
      reportPath.value = info.reportPath || ''
      fixedParams.value = info.fixedParams || {}
      state.value = 'ready'
    }
  } catch {
    state.value = 'notfound'
  }
}

async function verifyPassword() {
  if (!password.value) {
    passwordError.value = '请输入密码'
    return
  }
  verifying.value = true
  passwordError.value = ''
  try {
    const info = await LreportShareApi.verifyPassword(token, password.value)
    reportPath.value = info.reportPath || ''
    fixedParams.value = info.fixedParams || {}
    state.value = 'ready'
  } catch {
    passwordError.value = '密码错误，请重试'
  } finally {
    verifying.value = false
  }
}
</script>

<style scoped lang="scss">
.share-preview-page {
  display: flex;
  width: 100vw;
  height: 100vh;
  background: #f5f6fa;
  flex-direction: column;
}

.share-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

// ======== 密码卡片 ========
.password-card {
  display: flex;
  min-width: 360px;
  padding: 40px 48px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 24px rgb(0 0 0 / 8%);
  flex-direction: column;
  align-items: center;
  gap: 16px;

  .lock-icon {
    padding: 16px;
    font-size: 48px;
    color: #3370ff;
    background: #f0f4ff;
    border-radius: 50%;
  }

  .report-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
    text-align: center;
  }

  .password-hint {
    font-size: 13px;
    color: #909399;
  }

  .password-input {
    width: 100%;
  }

  .verify-btn {
    width: 100%;
    height: 40px;
    font-size: 15px;
  }

  .password-error {
    font-size: 12px;
    color: #f56c6c;
  }
}

// ======== 顶部栏 ========
.share-header {
  display: flex;
  height: 48px;
  padding: 0 20px;
  background: #fff;
  border-bottom: 1px solid #ebeef5;
  box-shadow: 0 1px 4px rgb(0 0 0 / 4%);
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;

  &-title {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 15px;
    font-weight: 600;
    color: #303133;

    .el-icon {
      font-size: 16px;
      color: #3370ff;
    }
  }

  &-actions {
    display: flex;
    align-items: center;
    gap: 4px;
  }
}

.share-body {
  flex: 1;
  overflow: hidden;
}
</style>
