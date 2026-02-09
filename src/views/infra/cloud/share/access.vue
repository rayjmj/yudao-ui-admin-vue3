<template>
  <div class="share-access-container">
    <!-- 加载中 -->
    <div v-if="loading" class="loading-wrapper">
      <el-icon class="loading-icon" :size="48"><Loading /></el-icon>
      <p>正在加载分享内容...</p>
    </div>

    <!-- 需要登录 -->
    <div v-else-if="needLogin" class="error-wrapper">
      <Icon icon="ep:user" :size="64" color="#409EFF" />
      <h2>请先登录</h2>
      <p>访问此分享链接需要登录系统</p>
      <el-button type="primary" @click="goLogin">去登录</el-button>
    </div>

    <!-- 需要输入提取码 -->
    <div v-else-if="needPassword" class="password-wrapper">
      <div class="share-card">
        <Icon icon="ep:lock" :size="64" color="#409EFF" />
        <h2>{{ basicShareInfo?.resourceName || '分享文件' }}</h2>
        <p class="share-info">该分享需要提取码才能访问</p>
        <el-form @submit.prevent="submitPassword" class="password-form">
          <el-input
            v-model="passwordInput"
            placeholder="请输入提取码"
            size="large"
            :maxlength="10"
            @keyup.enter="submitPassword"
          />
          <el-button type="primary" size="large" @click="submitPassword" :loading="verifying">
            验证
          </el-button>
        </el-form>
        <p v-if="passwordError" class="password-error">{{ passwordError }}</p>
      </div>
    </div>

    <!-- 分享不存在或已失效 -->
    <div v-else-if="error" class="error-wrapper">
      <Icon icon="ep:warning-filled" :size="64" color="#E6A23C" />
      <h2>{{ errorMessage }}</h2>
      <el-button type="primary" @click="goHome">返回首页</el-button>
    </div>

    <!-- 分享内容 -->
    <div v-else-if="shareData" class="content-wrapper">
      <div class="share-header">
        <div class="share-title">
          <Icon
            :icon="isFolder ? 'ep:folder' : getFileIcon(getExtension(shareData.resourceName))"
            :color="isFolder ? '#E6A23C' : getFileColor(getExtension(shareData.resourceName))"
            :size="32"
          />
          <h2>{{ shareData.resourceName }}</h2>
        </div>
        <div class="share-meta">
          <span>分享者: {{ shareData.creatorName || '匿名' }}</span>
          <span v-if="shareData.expireTime">有效期至: {{ formatDate(shareData.expireTime) }}</span>
          <span v-else>永久有效</span>
        </div>
      </div>

      <div class="share-actions">
        <el-button type="primary" size="large" @click="handleDownload">
          <Icon icon="ep:download" class="mr-5px" />
          下载文件
        </el-button>
      </div>

      <!-- 文件预览 -->
      <div v-if="!isFolder && previewUrl" class="preview-wrapper">
        <img v-if="isImage" :src="previewUrl" alt="预览" class="preview-image" />
        <div v-else class="no-preview">
          <Icon icon="ep:document" :size="64" color="#909399" />
          <p>该文件类型不支持预览</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Loading } from '@element-plus/icons-vue'
import * as CloudShareApi from '@/api/infra/cloud/share'
import { getFileIcon, getFileColor } from '@/utils/cloudDrive/icons'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'CloudShareAccess' })

const route = useRoute()
const router = useRouter()

// 状态
const loading = ref(true)
const error = ref(false)
const errorMessage = ref('')
const needLogin = ref(false)
const needPassword = ref(false)
const verifying = ref(false)
const passwordInput = ref('')
const passwordError = ref('')

// 分享信息
const basicShareInfo = ref<any>(null) // 基础分享信息（不含敏感内容）
const shareData = ref<any>(null) // 验证后的完整分享信息
const previewUrl = ref<string | null>(null)

// 计算属性
const isFolder = computed(() => shareData.value?.resourceType === 2)
const isImage = computed(() => {
  const ext = getExtension(shareData.value?.resourceName || '')
  return ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'].includes(ext.toLowerCase())
})

// 获取扩展名
const getExtension = (name: string) => {
  const parts = name.split('.')
  return parts.length > 1 ? parts[parts.length - 1] : ''
}

// 获取分享码
const shareCode = computed(() => route.params.code as string)

// 加载分享基础信息
const loadShareInfo = async () => {
  try {
    loading.value = true
    error.value = false
    needLogin.value = false
    needPassword.value = false

    // 获取分享基础信息
    const data = await CloudShareApi.getShareByCode(shareCode.value)
    
    if (!data) {
      error.value = true
      errorMessage.value = '分享不存在或已被取消'
      return
    }

    basicShareInfo.value = data

    // 检查分享是否需要密码
    if (data.password) {
      needPassword.value = true
      return
    }

    // 无密码，直接加载分享内容
    await loadShareContent()
  } catch (err: any) {
    // 检查是否是未登录错误（401）
    if (err.code === 401 || err.message?.includes('未登录') || err.message?.includes('认证')) {
      needLogin.value = true
    } else if (err.code === 1_001_008_008 || err.message?.includes('无权限')) {
      error.value = true
      errorMessage.value = '您没有权限访问此分享'
    } else {
      error.value = true
      errorMessage.value = err.message || '加载分享失败'
    }
  } finally {
    loading.value = false
  }
}

// 提交密码验证
const submitPassword = async () => {
  if (!passwordInput.value) {
    passwordError.value = '请输入提取码'
    return
  }

  try {
    verifying.value = true
    passwordError.value = ''

    // 调用验证接口
    await CloudShareApi.accessCloudShare({
      shareCode: shareCode.value,
      password: passwordInput.value
    })

    // 验证成功，加载分享内容
    needPassword.value = false
    await loadShareContent()
  } catch (err: any) {
    if (err.message?.includes('密码') || err.message?.includes('提取码')) {
      passwordError.value = '提取码错误，请重新输入'
    } else {
      passwordError.value = err.message || '验证失败'
    }
  } finally {
    verifying.value = false
  }
}

// 加载分享内容
const loadShareContent = async () => {
  shareData.value = basicShareInfo.value

  // 如果是文件，获取预览URL
  if (shareData.value.resourceType === 1) {
    try {
      previewUrl.value = await CloudShareApi.getShareDownloadUrl(shareCode.value)
    } catch (err) {
      console.error('获取预览URL失败', err)
    }
  }
}

// 下载文件
const handleDownload = async () => {
  try {
    // 使用代理下载URL（解决CDN防盗链问题）
    const proxyUrl = CloudShareApi.getShareProxyDownloadUrl(shareCode.value)
    
    // 使用 a 标签下载
    const link = document.createElement('a')
    link.href = proxyUrl
    link.download = shareData.value?.resourceName || 'download'
    link.style.display = 'none'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    
    ElMessage.success('下载已开始')
  } catch (err: any) {
    ElMessage.error(err.message || '下载失败')
  }
}

// 去登录
const goLogin = () => {
  // 保存当前路径，登录后返回
  router.push({
    path: '/login',
    query: { redirect: route.fullPath }
  })
}

// 返回首页
const goHome = () => {
  router.push('/')
}

onMounted(() => {
  if (shareCode.value) {
    loadShareInfo()
  } else {
    error.value = true
    errorMessage.value = '无效的分享链接'
    loading.value = false
  }
})
</script>

<style lang="scss" scoped>
.share-access-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.loading-wrapper,
.error-wrapper,
.password-wrapper {
  text-align: center;
  color: #fff;

  h2 {
    margin: 20px 0;
  }
}

.loading-icon {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.share-card {
  background: #fff;
  border-radius: 12px;
  padding: 40px 60px;
  color: #333;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);

  h2 {
    color: #333;
    margin: 16px 0 8px;
  }

  .share-info {
    color: #666;
    font-size: 14px;
    margin-bottom: 24px;
  }

  .password-form {
    display: flex;
    gap: 12px;
    margin-top: 20px;

    .el-input {
      flex: 1;
    }
  }

  .password-error {
    color: #f56c6c;
    font-size: 13px;
    margin-top: 12px;
  }
}

.content-wrapper {
  background: #fff;
  border-radius: 12px;
  padding: 40px;
  width: 100%;
  max-width: 800px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
}

.share-header {
  margin-bottom: 30px;

  .share-title {
    display: flex;
    align-items: center;
    gap: 12px;

    h2 {
      margin: 0;
      font-size: 24px;
      color: #333;
    }
  }

  .share-meta {
    margin-top: 12px;
    display: flex;
    gap: 20px;
    font-size: 14px;
    color: #666;
  }
}

.share-actions {
  display: flex;
  justify-content: center;
  margin: 30px 0;
}

.preview-wrapper {
  margin-top: 30px;
  border-top: 1px solid #eee;
  padding-top: 30px;

  .preview-image {
    max-width: 100%;
    max-height: 500px;
    display: block;
    margin: 0 auto;
    border-radius: 8px;
  }

  .no-preview {
    text-align: center;
    padding: 40px;
    color: #999;

    p {
      margin-top: 16px;
    }
  }
}
</style>
