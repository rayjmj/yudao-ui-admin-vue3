<template>
  <ContentWrap>
    <div class="appearance-container">
      <el-form ref="formRef" v-loading="loading" :model="formData" label-width="120px" class="max-w-600px">
        <el-form-item label="系统Logo">
          <div class="flex items-center gap-16px">
            <el-input v-model="formData.logoUrl" placeholder="请输入Logo地址 (URL)" clearable />
            <el-avatar v-if="formData.logoUrl" :src="formData.logoUrl" :size="40" shape="square" />
          </div>
        </el-form-item>

        <el-form-item label="主题色">
          <div class="flex items-center gap-16px">
            <el-color-picker v-model="formData.themeColor" show-alpha />
            <span v-if="formData.themeColor" class="text-13px text-gray-500">{{ formData.themeColor }}</span>
          </div>
        </el-form-item>

        <el-form-item label="欢迎语">
          <el-input
            v-model="formData.welcomeMsg"
            type="textarea"
            :rows="4"
            placeholder="请输入聊天欢迎语"
          />
        </el-form-item>

        <el-form-item label="系统名称">
          <el-input v-model="formData.systemName" placeholder="请输入系统显示名称" />
        </el-form-item>

        <el-form-item label="页脚文本">
          <el-input v-model="formData.footerText" placeholder="请输入页脚文本" />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSave" v-hasPermi="['ai:aq-appearance:update']">
            <Icon icon="ep:check" class="mr-5px" /> 保存设置
          </el-button>
          <el-button @click="handleReset">
            <Icon icon="ep:refresh" class="mr-5px" /> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { AqSettingApi } from '@/api/aiquotient/setting'

defineOptions({ name: 'AqAppearance' })

const message = useMessage()
const loading = ref(true)

// 外观相关的设置键
const APPEARANCE_KEYS = ['logo_url', 'theme_color', 'welcome_msg', 'system_name', 'footer_text']

const formData = reactive({
  logoUrl: '',
  themeColor: '',
  welcomeMsg: '',
  systemName: '',
  footerText: ''
})

// 键名到表单字段的映射
const keyToField: Record<string, keyof typeof formData> = {
  'logo_url': 'logoUrl',
  'theme_color': 'themeColor',
  'welcome_msg': 'welcomeMsg',
  'system_name': 'systemName',
  'footer_text': 'footerText'
}
const fieldToKey: Record<string, string> = {
  'logoUrl': 'logo_url',
  'themeColor': 'theme_color',
  'welcomeMsg': 'welcome_msg',
  'systemName': 'system_name',
  'footerText': 'footer_text'
}

// 原始值用于重置
const originalData = reactive({ ...formData })

/** 加载设置 */
const loadSettings = async () => {
  loading.value = true
  try {
    const allSettings = await AqSettingApi.getSettingList()
    // 从全部设置中提取外观相关的
    for (const setting of allSettings) {
      const field = keyToField[setting.settingKey]
      if (field) {
        ;(formData as any)[field] = setting.settingValue || ''
      }
    }
    Object.assign(originalData, formData)
  } finally {
    loading.value = false
  }
}

/** 保存设置 */
const handleSave = async () => {
  loading.value = true
  try {
    // 逐项保存有变化的设置
    for (const [field, key] of Object.entries(fieldToKey)) {
      const value = (formData as any)[field]
      const original = (originalData as any)[field]
      if (value !== original) {
        await AqSettingApi.updateSetting({ key, value: value || '' })
      }
    }
    Object.assign(originalData, formData)
    message.success('保存成功')
  } catch {
    message.error('保存失败')
  } finally {
    loading.value = false
  }
}

/** 重置 */
const handleReset = () => {
  Object.assign(formData, originalData)
}

onMounted(() => {
  loadSettings()
})
</script>

<style scoped>
.appearance-container {
  padding: 20px;
}
</style>
