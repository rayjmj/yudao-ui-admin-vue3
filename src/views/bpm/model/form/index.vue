<template>
  <ContentWrap :body-style="{ padding: '0' }">
    <div v-show="currentStep >= 0" class="bpm-model-shell">
      <header class="bpm-model-shell__header">
        <div class="bpm-model-shell__header-grid">
          <div class="bpm-model-shell__header-grid-lead">
            <button
              type="button"
              class="bpm-model-shell__back"
              :aria-label="t('common.back')"
              @click="handleBack"
            >
              <Icon icon="ep:arrow-left" class="text-18px" />
            </button>
            <div class="bpm-model-shell__title-block min-w-0">
              <h1 class="bpm-model-shell__title truncate">
                {{ formData.name || t('bpm.u.createWorkflow') }}
              </h1>
              <p class="bpm-model-shell__subtitle">
                {{ t('bpm.modelForm.pageSubtitle') }}
              </p>
            </div>
          </div>

          <div class="bpm-model-shell__header-grid-core">
            <nav class="bpm-stepper" aria-label="workflow steps">
              <template v-for="(step, index) in steps" :key="index">
                <button
                  type="button"
                  class="bpm-stepper__btn"
                  :class="{
                    'is-active': currentStep === index,
                    'is-done': currentStep > index
                  }"
                  @click="handleStepClick(index)"
                >
                  <span class="bpm-stepper__index">
                    <Icon v-if="currentStep > index" icon="ep:check" class="text-14px" />
                    <span v-else>{{ index + 1 }}</span>
                  </span>
                  <span class="bpm-stepper__label">{{ step.title }}</span>
                </button>
                <span
                  v-if="index < steps.length - 1"
                  class="bpm-stepper__rail"
                  :class="{ 'is-done': currentStep > index }"
                  aria-hidden="true"
                ></span>
              </template>
            </nav>
          </div>

          <div class="bpm-model-shell__header-grid-trail" aria-hidden="true"></div>
        </div>
      </header>

      <main class="bpm-model-shell__main">
        <div
          :class="[
            'bpm-model-shell__align',
            'bpm-model-shell__align--main',
            currentStep >= 2 ? 'bpm-model-shell__align--wide' : ''
          ]"
        >
          <div v-if="currentStep === 0" class="bpm-model-shell__panel">
            <BasicInfo
              v-model="formData"
              :categoryList="categoryList"
              :deptList="deptList"
              ref="basicInfoRef"
            />
          </div>

          <div v-if="currentStep === 1" class="bpm-model-shell__panel">
            <FormDesign v-model="formData" :formList="formList" ref="formDesignRef" />
          </div>

          <div v-if="currentStep === 2" class="bpm-model-shell__panel">
            <ProcessDesign v-model="formData" ref="processDesignRef" />
          </div>

          <div v-show="currentStep === 3" class="bpm-model-shell__panel">
            <ExtraSettings ref="extraSettingsRef" v-model="formData" />
          </div>
        </div>
      </main>

      <footer class="bpm-model-shell__footer">
        <div class="bpm-model-shell__align bpm-model-shell__align--footer">
          <p class="bpm-model-shell__footer-hint">
            {{ t('bpm.modelForm.stepProgress', { current: currentStep + 1, total: steps.length }) }}
          </p>
          <div class="bpm-model-shell__footer-actions">
            <el-button v-if="actionType === 'update'" size="large" type="success" @click="handleDeploy">
              {{ t('bpm.u.faBu') }}
            </el-button>
            <el-button size="large" type="primary" @click="handleSave">
              <span v-if="actionType === 'definition'">{{ t('bpm.modelForm.restore') }}</span>
              <span v-else>{{ t('common.save') }}</span>
            </el-button>
          </div>
        </div>
      </footer>
    </div>
  </ContentWrap>
</template>

<script lang="ts" setup>
import { useRoute, useRouter } from 'vue-router'
import { useMessage } from '@/hooks/web/useMessage'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useUserStoreWithOut } from '@/store/modules/user'
import * as ModelApi from '@/api/bpm/model'
import * as FormApi from '@/api/bpm/form'
import { CategoryApi, CategoryVO } from '@/api/bpm/category'
import * as DeptApi from '@/api/system/dept'
import * as DefinitionApi from '@/api/bpm/definition'
import { BpmModelFormType, BpmModelType, BpmAutoApproveType } from '@/utils/constants'
import BasicInfo from './BasicInfo.vue'
import FormDesign from './FormDesign.vue'
import ProcessDesign from './ProcessDesign.vue'
import ExtraSettings from './ExtraSettings.vue'
import { useTagsView } from '@/hooks/web/useTagsView'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const router = useRouter()
const { delView } = useTagsViewStore() // 视图操作
const tagsView = useTagsView()
const route = useRoute()
const message = useMessage()
const userStore = useUserStoreWithOut()

// 组件引用
const basicInfoRef = ref()
const formDesignRef = ref()
const processDesignRef = ref()
const extraSettingsRef = ref()

/** 步骤校验函数 */
const validateBasic = async () => {
  await basicInfoRef.value?.validate()
}

/** 表单设计校验 */
const validateForm = async () => {
  await formDesignRef.value?.validate()
}

/** 流程设计校验 */
const validateProcess = async () => {
  await processDesignRef.value?.validate()
}

const currentStep = ref(-1) // 步骤控制。-1 用于，一开始全部不展示等当前页面数据初始化完成

const steps = [
  { title: '基本信息', validator: validateBasic },
  { title: '表单设计', validator: validateForm },
  { title: '流程设计', validator: validateProcess },
  { title: '更多设置', validator: null }
]

// 表单数据
const formData: any = ref({
  id: undefined,
  name: '',
  nameI18n: '',
  key: '',
  category: undefined,
  icon: undefined,
  description: '',
  descriptionI18n: '',
  type: BpmModelType.BPMN,
  formType: BpmModelFormType.NORMAL,
  formId: '',
  formCustomCreatePath: '',
  formCustomViewPath: '',
  visible: true,
  startUserType: undefined,
  startUserIds: [],
  startDeptIds: [],
  managerUserIds: [],
  allowCancelRunningProcess: true,
  processIdRule: {
    enable: false,
    prefix: '',
    infix: '',
    postfix: '',
    length: 5
  },
  autoApprovalType: BpmAutoApproveType.NONE,
  titleSetting: {
    enable: false,
    title: ''
  },
  summarySetting: {
    enable: false,
    summary: []
  },
  allowWithdrawTask: false,
  printTemplateSetting: {
    enable: false
  }
})

// 流程数据
const processData = ref<any>()

provide('processData', processData)
provide('modelData', formData)

// 数据列表
const formList = ref([])
const categoryList = ref<CategoryVO[]>([])
const deptList = ref<DeptApi.DeptVO[]>([])

/** 初始化数据 */
const actionType = route.params.type as string
const initData = async () => {
  if (actionType === 'definition') {
    // 情况一：流程定义场景（恢复）
    const definitionId = route.params.id as string
    const data = await DefinitionApi.getProcessDefinition(definitionId)
    // 将 definition => model，最终赋值
    data.type = data.modelType
    delete data.modelType
    data.id = data.modelId
    delete data.modelId
    if (data.simpleModel) {
      data.simpleModel = JSON.parse(data.simpleModel)
    }
    formData.value = data
    formData.value.startUserType =
      formData.value.startUserIds?.length > 0 ? 1 : formData.value?.startDeptIds?.length > 0 ? 2 : 0
  } else if (['update', 'copy'].includes(actionType)) {
    // 情况二：修改场景/复制场景
    const modelId = route.params.id as string
    formData.value = await ModelApi.getModel(modelId)
    formData.value.startUserType =
      formData.value.startUserIds?.length > 0 ? 1 : formData.value?.startDeptIds?.length > 0 ? 2 : 0

    // 特殊：复制场景
    if (route.params.type === 'copy') {
      delete formData.value.id
      if (formData.value.bpmnXml) {
        formData.value.bpmnXml = formData.value.bpmnXml.replaceAll(
          formData.value.name,
          formData.value.name + '副本'
        )
        formData.value.bpmnXml = formData.value.bpmnXml.replaceAll(
          formData.value.key,
          formData.value.key + '_copy'
        )
      }
      formData.value.name += '副本'
      formData.value.key += '_copy'
      tagsView.setTitle('复制流程')
    }
  } else {
    // 情况三：新增场景
    formData.value.startUserType = 0 // 全体
    formData.value.managerUserIds.push(userStore.getUser.id)
  }

  // 获取表单列表
  formList.value = await FormApi.getFormSimpleList()
  // 获取分类列表
  categoryList.value = await CategoryApi.getCategorySimpleList()
  // 获取部门列表
  deptList.value = await DeptApi.getSimpleDeptList()

  // 最终，设置 currentStep 切换到第一步
  currentStep.value = 0

  // 兼容，以前未配置更多设置的流程
  extraSettingsRef.value.initData()
}

/** 根据类型切换流程数据 */
watch(
  async () => formData.value.type,
  () => {
    if (formData.value.type === BpmModelType.BPMN) {
      processData.value = formData.value.bpmnXml
    } else if (formData.value.type === BpmModelType.SIMPLE) {
      processData.value = formData.value.simpleModel
    }
  },
  {
    immediate: true
  }
)

/** 校验所有步骤数据是否完整 */
const validateAllSteps = async () => {
  try {
    // 基本信息校验
    try {
      await validateBasic()
    } catch (error) {
      currentStep.value = 0
      throw new Error('请完善基本信息')
    }

    // 表单设计校验
    try {
      await validateForm()
    } catch (error) {
      currentStep.value = 1
      throw new Error('请完善自定义表单信息')
    }

    // 流程设计校验

    // 表单设计校验
    try {
      await validateProcess()
    } catch (error) {
      currentStep.value = 2
      throw new Error('请设计流程')
    }

    return true
  } catch (error) {
    throw error
  }
}

/** 保存操作 */
const handleSave = async () => {
  try {
    // 保存前校验所有步骤的数据
    await validateAllSteps()

    // 更新表单数据
    const modelData = {
      ...formData.value
    }

    if (actionType === 'definition') {
      // 情况一：流程定义场景（恢复）
      await ModelApi.updateModel(modelData)
      // 提示成功
      message.success('恢复成功，可点击【发布】按钮，进行发布模型')
    } else if (actionType === 'update') {
      // 修改场景
      await ModelApi.updateModel(modelData)
      // 提示成功
      message.success('修改成功，可点击【发布】按钮，进行发布模型')
    } else if (actionType === 'copy') {
      // 情况三：复制场景
      formData.value.id = await ModelApi.createModel(modelData)
      // 提示成功
      message.success('复制成功，可点击【发布】按钮，进行发布模型')
    } else {
      // 情况四：新增场景
      formData.value.id = await ModelApi.createModel(modelData)
      // 提示成功
      message.success('新建成功，可点击【发布】按钮，进行发布模型')
    }

    // 返回列表页（排除更新的情况）
    if (actionType !== 'update') {
      await router.push({ name: 'BpmModel' })
    }
  } catch (error: any) {
    console.error('保存失败:', error)
    message.warning(error.message || '请完善所有步骤的必填信息')
  }
}

/** 发布操作 */
const handleDeploy = async () => {
  try {
    // 修改场景下直接发布，新增场景下需要先确认
    if (!formData.value.id) {
      await message.confirm('是否确认发布该流程？')
    }
    // 校验所有步骤
    await validateAllSteps()

    // 更新表单数据
    const modelData = {
      ...formData.value
    }

    // 先保存所有数据
    if (formData.value.id) {
      await ModelApi.updateModel(modelData)
    } else {
      const result = await ModelApi.createModel(modelData)
      formData.value.id = result.id
    }

    // 发布
    await ModelApi.deployModel(formData.value.id)
    message.success('发布成功')
    // 返回列表页
    await router.push({ name: 'BpmModel' })
  } catch (error: any) {
    console.error('发布失败:', error)
    message.warning(error.message || '发布失败')
  }
}

/** 步骤切换处理 */
const handleStepClick = async (index: number) => {
  try {
    if (index !== 0) {
      await validateBasic()
    }
    if (index !== 1) {
      await validateForm()
    }
    if (index !== 2) {
      await validateProcess()
    }

    // 切换步骤
    currentStep.value = index

    // 如果切换到流程设计步骤，等待组件渲染完成后刷新设计器
    if (index === 2) {
      await nextTick()
      // 等待更长时间确保组件完全初始化
      await new Promise((resolve) => setTimeout(resolve, 200))
      if (processDesignRef.value?.refresh) {
        await processDesignRef.value.refresh()
      }
    }
  } catch (error) {
    console.error('步骤切换失败:', error)
    message.warning('请先完善当前步骤必填信息')
  }
}

/** 返回列表页 */
const handleBack = () => {
  // 先删除当前页签
  delView(unref(router.currentRoute))
  // 跳转到列表页
  router.push({ name: 'BpmModel' })
}

/** 初始化 */
onMounted(async () => {
  await initData()
})

// 添加组件卸载前的清理代码
onBeforeUnmount(() => {
  // 清理所有的引用
  basicInfoRef.value = null
  formDesignRef.value = null
  processDesignRef.value = null
})
</script>

<style lang="scss" scoped>
$rail: rgba(15, 23, 42, 0.12);

.bpm-model-shell {
  display: flex;
  min-height: min(62vh, 840px);
  flex-direction: column;
  background: linear-gradient(
    180deg,
    color-mix(in srgb, var(--el-color-primary) 4%, var(--el-bg-color)) 0%,
    var(--el-bg-color) 48px
  );
}

.bpm-model-shell__header {
  flex-shrink: 0;
  padding: 0;
  border-bottom: 1px solid $rail;
  background: var(--el-bg-color);
}

/* 与表单「基础设置」等正文同一左缘：步骤条 / 主内容 / 底栏共用 880px（不含返回与标题行） */
.bpm-model-shell__align {
  box-sizing: border-box;
  width: 100%;
  max-width: 880px;
  margin-inline: auto;
  padding-inline: 18px;
}

.bpm-model-shell__align--wide {
  max-width: none;
}

/* 同一行：左侧返回+标题 | 中间 880px 与表单对齐放步骤条 | 右侧留白平衡 */
.bpm-model-shell__header-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 880px) minmax(0, 1fr);
  align-items: center;
  column-gap: 12px;
  padding-block: 14px;
  padding-inline: 18px;
  box-sizing: border-box;
}

.bpm-model-shell__header-grid-lead {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.bpm-model-shell__header-grid-core {
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  padding-inline: 18px;
}

.bpm-model-shell__header-grid-trail {
  min-width: 0;
}

.bpm-model-shell__align--main {
  padding-block: 18px 16px;
}

.bpm-model-shell__align--footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-block: 12px;
}

.bpm-model-shell__back {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: var(--el-text-color-regular);
  cursor: pointer;
  background: color-mix(in srgb, var(--el-fill-color-light) 88%, transparent);
  border: 1px solid $rail;
  border-radius: 10px;
  transition:
    color 0.15s ease,
    background 0.15s ease,
    border-color 0.15s ease;

  &:hover {
    color: var(--el-color-primary);
    background: color-mix(in srgb, var(--el-color-primary) 8%, var(--el-bg-color));
    border-color: color-mix(in srgb, var(--el-color-primary) 28%, transparent);
  }
}

.bpm-model-shell__title {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--el-text-color-primary);
}

.bpm-model-shell__subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.4;
  color: var(--el-text-color-secondary);
}

.bpm-stepper {
  display: flex;
  flex: 0 1 auto;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-start;
  gap: 4px 6px;
  min-width: 0;
}

.bpm-stepper__btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  max-width: 100%;
  padding: 7px 12px;
  cursor: pointer;
  color: var(--el-text-color-regular);
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-border-color);
  border-radius: 999px;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05);
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    color 0.15s ease;

  &:hover {
    color: var(--el-text-color-primary);
    border-color: color-mix(in srgb, var(--el-color-primary) 35%, var(--el-border-color));
    box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
  }

  &.is-done {
    color: var(--el-color-success);
    background: color-mix(in srgb, var(--el-color-success) 10%, var(--el-bg-color));
    border-color: color-mix(in srgb, var(--el-color-success) 35%, var(--el-border-color-lighter));
  }

  &.is-active {
    color: var(--el-color-primary);
    background: var(--el-bg-color);
    border-color: color-mix(in srgb, var(--el-color-primary) 45%, var(--el-border-color));
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--el-color-primary) 25%, transparent),
      0 6px 18px rgba(15, 23, 42, 0.08);
  }
}

.bpm-stepper__index {
  box-sizing: border-box;
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  font-size: 13px;
  font-weight: 700;
  border-radius: 50%;
  transition: inherit;
}

.bpm-stepper__btn:not(.is-active):not(.is-done) .bpm-stepper__index {
  color: var(--el-text-color-primary);
  background: var(--el-bg-color);
  border: 1px solid var(--el-border-color);
}

.bpm-stepper__btn.is-done .bpm-stepper__index {
  color: #fff;
  background: var(--el-color-success);
}

.bpm-stepper__btn.is-active .bpm-stepper__index {
  color: #fff;
  background: var(--el-color-primary);
}

.bpm-stepper__label {
  font-size: 13px;
  font-weight: 600;
  line-height: 1.25;
  white-space: nowrap;
}

.bpm-stepper__btn:not(.is-active):not(.is-done) .bpm-stepper__label {
  color: var(--el-text-color-primary);
  font-weight: 600;
}

.bpm-stepper__rail {
  display: none;
  flex: 1;
  min-width: 12px;
  max-width: 40px;
  height: 2px;
  margin: 0 2px;
  background: $rail;
  border-radius: 1px;

  &.is-done {
    background: color-mix(in srgb, var(--el-color-success) 55%, $rail);
  }
}

@media (width >= 900px) {
  .bpm-stepper__rail {
    display: block;
  }
}

.bpm-model-shell__main {
  flex: 1;
  min-height: 0;
  padding: 0;
  overflow-y: auto;
}

.bpm-model-shell__panel {
  width: 100%;
}

.bpm-model-shell__footer {
  flex-shrink: 0;
  padding: 0;
  border-top: 1px solid $rail;
  background: color-mix(in srgb, var(--el-bg-color) 92%, var(--el-fill-color-light));
  backdrop-filter: blur(10px);
}

.bpm-model-shell__footer-hint {
  margin: 0;
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.bpm-model-shell__footer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: flex-end;
}
</style>
