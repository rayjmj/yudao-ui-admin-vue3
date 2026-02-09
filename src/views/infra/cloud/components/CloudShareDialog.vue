<template>
  <!-- 创建分享弹窗 -->
  <Dialog v-model="dialogVisible" title="分享" width="500px">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <!-- 分享资源信息 -->
      <div class="share-resource">
        <Icon
          :icon="resourceInfo.icon"
          :color="resourceInfo.color"
          :size="32"
          class="resource-icon"
        />
        <div class="resource-info">
          <div class="resource-name">{{ resourceInfo.name }}</div>
          <div class="resource-type">{{ resourceInfo.typeLabel }}</div>
        </div>
      </div>

      <!-- 分享说明 -->
      <el-alert
        type="info"
        :closable="false"
        show-icon
        style="margin-bottom: 20px"
      >
        <template #title>
          内部分享：分享链接仅系统用户登录后可访问，且需要对该文件有查看权限
        </template>
      </el-alert>

      <!-- 提取码设置 -->
      <el-form-item label="提取码">
        <el-input
          v-model="formData.password"
          placeholder="留空则无需提取码"
          style="width: 200px"
          maxlength="8"
        >
          <template #append>
            <el-button @click="generatePassword">随机</el-button>
          </template>
        </el-input>
      </el-form-item>

      <!-- 有效期设置 -->
      <el-form-item label="有效期">
        <el-radio-group v-model="expireType" @change="handleExpireTypeChange">
          <el-radio value="forever">永久有效</el-radio>
          <el-radio value="7days">7天</el-radio>
          <el-radio value="30days">30天</el-radio>
          <el-radio value="custom">自定义</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item v-if="expireType === 'custom'" label="">
        <el-date-picker
          v-model="formData.expireTime"
          type="datetime"
          placeholder="选择过期时间"
          :disabled-date="disabledDate"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="formLoading" @click="submitForm">
        创建分享
      </el-button>
    </template>
  </Dialog>

  <!-- 分享结果弹窗 -->
  <Dialog v-model="resultDialogVisible" title="分享成功" width="500px">
    <div class="share-result-dialog">
      <div class="success-icon">
        <Icon icon="ep:circle-check-filled" :size="48" color="#67C23A" />
      </div>
      <p class="success-text">分享链接已创建</p>

      <el-form label-width="80px">
        <el-form-item label="分享链接">
          <el-input v-model="shareResult.link" readonly>
            <template #append>
              <el-button @click="copyLink">复制</el-button>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item v-if="shareResult.password" label="提取码">
          <el-input v-model="shareResult.password" readonly style="width: 150px">
            <template #append>
              <el-button @click="copyPassword">复制</el-button>
            </template>
          </el-input>
        </el-form-item>
      </el-form>

      <div class="copy-all-btn">
        <el-button type="primary" size="large" @click="copyAll">
          复制链接{{ shareResult.password ? '和提取码' : '' }}
        </el-button>
      </div>
    </div>

    <template #footer>
      <el-button type="primary" @click="resultDialogVisible = false">完成</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { ref, reactive, computed } from 'vue'
import { ElForm } from 'element-plus'
import type { CloudListItemVO, CloudShareCreateReqVO } from '@/api/infra/cloud/types'
import * as CloudShareApi from '@/api/infra/cloud/share'
import { SHARE_TYPE, RESOURCE_TYPE, generateSharePassword } from '@/utils/cloudDrive/constants'
import { getFileIcon, getFileColor, FOLDER_ICON } from '@/utils/cloudDrive/icons'
import { useClipboard } from '@vueuse/core'

defineOptions({ name: 'CloudShareDialog' })

const emit = defineEmits<{
  (e: 'success'): void
}>()

// 创建弹窗状态
const dialogVisible = ref(false)
const formLoading = ref(false)

// 结果弹窗状态
const resultDialogVisible = ref(false)

// 表单引用
const formRef = ref<InstanceType<typeof ElForm>>()

// 分享的资源
const resource = ref<CloudListItemVO | null>(null)

// 资源信息（用于展示）
const resourceInfo = computed(() => {
  if (!resource.value) {
    return { name: '', icon: '', color: '', typeLabel: '' }
  }

  const isFolder = resource.value.type === 'folder'
  return {
    name: resource.value.name,
    icon: isFolder ? FOLDER_ICON : getFileIcon(resource.value.extension || ''),
    color: isFolder ? '#E6A23C' : getFileColor(resource.value.extension || ''),
    typeLabel: isFolder ? '文件夹' : '文件'
  }
})

// 表单数据
const formData = ref({
  shareType: SHARE_TYPE.INTERNAL,
  password: '',
  expireTime: null as Date | null
})

// 过期类型
const expireType = ref<'forever' | '7days' | '30days' | 'custom'>('forever')

// 表单校验规则
const formRules = reactive({})

// 分享结果
const shareResult = reactive({
  link: '',
  password: ''
})

// 剪贴板
const { copy } = useClipboard()

// 处理过期类型变化
const handleExpireTypeChange = (type: string) => {
  const now = new Date()
  switch (type) {
    case 'forever':
      formData.value.expireTime = null
      break
    case '7days':
      formData.value.expireTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      break
    case '30days':
      formData.value.expireTime = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
      break
    case 'custom':
      formData.value.expireTime = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000)
      break
  }
}

// 禁用过去的日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 8.64e7
}

// 生成随机提取码
const generatePassword = () => {
  formData.value.password = generateSharePassword()
}

// 重置表单
const resetForm = () => {
  formData.value = {
    shareType: SHARE_TYPE.INTERNAL,
    password: '',
    expireTime: null
  }
  expireType.value = 'forever'
  formRef.value?.resetFields()
}

// 打开对话框
const open = (item: CloudListItemVO) => {
  resetForm()
  resource.value = item
  dialogVisible.value = true
}

// 提交表单
const submitForm = async () => {
  if (!resource.value) return

  formLoading.value = true
  try {
    const data: CloudShareCreateReqVO = {
      shareType: SHARE_TYPE.INTERNAL,
      resourceType: resource.value.type === 'folder' ? RESOURCE_TYPE.FOLDER : RESOURCE_TYPE.FILE,
      resourceId: resource.value.id,
      password: formData.value.password || undefined,
      // 发送时间戳（毫秒），框架使用 TimestampLocalDateTimeDeserializer
      expireTime: formData.value.expireTime ? formData.value.expireTime.getTime() : undefined
    }

    const result = await CloudShareApi.createCloudShare(data)

    // 关闭创建弹窗
    dialogVisible.value = false

    // 设置分享结果并打开结果弹窗
    shareResult.link = CloudShareApi.getCloudShareLink(result.shareCode)
    shareResult.password = formData.value.password || ''
    resultDialogVisible.value = true

    emit('success')
  } finally {
    formLoading.value = false
  }
}

// 复制链接
const copyLink = async () => {
  await copy(shareResult.link)
  ElMessage.success('链接已复制')
}

// 复制提取码
const copyPassword = async () => {
  if (shareResult.password) {
    await copy(shareResult.password)
    ElMessage.success('提取码已复制')
  }
}

// 复制全部
const copyAll = async () => {
  let text = shareResult.link
  if (shareResult.password) {
    text += `\n提取码: ${shareResult.password}`
  }
  await copy(text)
  ElMessage.success('已复制到剪贴板')
}

// 暴露方法
defineExpose({ open })
</script>

<style lang="scss" scoped>
.share-resource {
  display: flex;
  align-items: center;
  padding: 16px;
  margin-bottom: 20px;
  background: var(--el-fill-color-lighter);
  border-radius: 8px;

  .resource-icon {
    margin-right: 12px;
  }

  .resource-info {
    .resource-name {
      font-size: 14px;
      font-weight: 500;
      color: var(--el-text-color-primary);
    }

    .resource-type {
      margin-top: 4px;
      font-size: 12px;
      color: var(--el-text-color-secondary);
    }
  }
}

:deep(.el-radio-group) {
  display: flex;
  flex-direction: column;
  gap: 12px;

  .el-radio {
    height: auto;
    margin-right: 0;
  }
}

.share-result-dialog {
  text-align: center;

  .success-icon {
    margin-bottom: 12px;
  }

  .success-text {
    margin-bottom: 24px;
    font-size: 16px;
    color: var(--el-text-color-primary);
  }

  :deep(.el-form) {
    text-align: left;
  }

  .copy-all-btn {
    margin-top: 24px;
  }
}
</style>
