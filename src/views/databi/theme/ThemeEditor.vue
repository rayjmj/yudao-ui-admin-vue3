<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="700">
    <el-row :gutter="20">
      <el-col :span="14">
        <el-form
          ref="formRef"
          v-loading="formLoading"
          :model="formData"
          :rules="formRules"
          label-width="100px"
          size="small"
        >
          <el-form-item label="主题名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入主题名称" />
          </el-form-item>
          <el-form-item label="Logo" prop="logoUrl">
            <el-input v-model="formData.logoUrl" placeholder="Logo 图片URL" />
          </el-form-item>
          <el-form-item label="登录背景" prop="loginBgUrl">
            <el-input v-model="formData.loginBgUrl" placeholder="登录背景图URL" />
          </el-form-item>
          <el-form-item label="主色调" prop="primaryColor">
            <el-color-picker v-model="formData.primaryColor" />
          </el-form-item>
          <el-form-item label="导航栏风格" prop="navStyle">
            <el-radio-group v-model="formData.navStyle">
              <el-radio label="light">浅色</el-radio>
              <el-radio label="dark">深色</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="图表色系" prop="chartColorScheme">
            <div class="color-scheme-editor">
              <el-color-picker
                v-for="(_c, i) in formData.chartColorScheme"
                :key="i"
                v-model="formData.chartColorScheme[i]"
                size="small"
              />
              <el-button size="small" @click="addColor">+</el-button>
            </div>
          </el-form-item>
          <el-form-item label="自定义CSS" prop="customCss">
            <el-input
              v-model="formData.customCss"
              type="textarea"
              :rows="4"
              placeholder="请输入自定义 CSS"
            />
          </el-form-item>
        </el-form>
      </el-col>
      <el-col :span="10">
        <div
          class="theme-live-preview"
          :style="{ background: formData.primaryColor || '#409eff' }"
        >
          <div
            class="preview-nav"
            :style="{
              background: formData.navStyle === 'dark' ? '#1d1e1f' : '#fff',
              color: formData.navStyle === 'dark' ? '#fff' : '#333'
            }"
          >
            <div class="nav-logo">Logo</div>
            <div class="nav-item">菜单1</div>
            <div class="nav-item">菜单2</div>
          </div>
          <div class="preview-body">
            <div class="preview-card">
              <div
                v-for="(c, i) in (formData.chartColorScheme || []).slice(0, 6)"
                :key="i"
                class="bar"
                :style="{ background: c, height: 20 + Math.random() * 60 + 'px' }"
              ></div>
            </div>
          </div>
        </div>
      </el-col>
    </el-row>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="handleSubmit">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { ThemeApi } from '@/api/databi/theme'

defineOptions({ name: 'DatabiThemeEditor' })

const emit = defineEmits(['success'])
const message = useMessage()
const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formRef = ref()

const formData = ref({
  id: undefined as number | undefined,
  name: '',
  primaryColor: '#409eff',
  navStyle: 'dark',
  logoUrl: '',
  loginBgUrl: '',
  chartColorScheme: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'] as string[],
  customCss: ''
})

const formRules = reactive({
  name: [{ required: true, message: '主题名称不能为空', trigger: 'blur' }]
})

/** 打开弹窗 */
const open = (data?: any) => {
  dialogVisible.value = true
  resetForm()
  if (data) {
    dialogTitle.value = '编辑主题'
    formData.value = {
      ...data,
      chartColorScheme: [...(data.chartColorScheme || [])]
    }
  } else {
    dialogTitle.value = '新建主题'
  }
}
defineExpose({ open })

/** 添加颜色 */
const addColor = () => {
  formData.value.chartColorScheme.push('#409eff')
}

/** 提交表单 */
const handleSubmit = async () => {
  if (!formRef.value) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    if (formData.value.id) {
      await ThemeApi.updateTheme(formData.value)
      message.success('修改成功')
    } else {
      await ThemeApi.createTheme(formData.value)
      message.success('新增成功')
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    name: '',
    primaryColor: '#409eff',
    navStyle: 'dark',
    logoUrl: '',
    loginBgUrl: '',
    chartColorScheme: ['#5470c6', '#91cc75', '#fac858', '#ee6666', '#73c0de'],
    customCss: ''
  }
  formRef.value?.resetFields()
}
</script>
<style scoped lang="scss">
.theme-live-preview {
  border-radius: 8px;
  overflow: hidden;
  height: 300px;
  position: relative;
}

.preview-nav {
  padding: 10px;
  font-size: 12px;

  .nav-logo {
    font-weight: 700;
    margin-bottom: 8px;
  }

  .nav-item {
    padding: 4px 0;
  }
}

.preview-body {
  padding: 10px;
}

.preview-card {
  display: flex;
  align-items: flex-end;
  gap: 6px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 6px;
  padding: 10px;
  height: 120px;
}

.bar {
  width: 24px;
  border-radius: 3px 3px 0 0;
}

.color-scheme-editor {
  display: flex;
  gap: 4px;
  flex-wrap: wrap;
  align-items: center;
}
</style>
