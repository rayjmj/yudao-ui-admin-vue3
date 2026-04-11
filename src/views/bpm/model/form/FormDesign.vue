<template>
  <el-form
    ref="formRef"
    :model="modelData"
    :rules="rules"
    label-position="top"
    require-asterisk-position="right"
    class="bpm-form-design"
  >
    <el-form-item :label="t('bpm.u.biaoDanLeiXing')" prop="formType" class="mb-20px">
      <el-radio-group v-model="modelData.formType">
        <el-radio
          v-for="dict in getIntDictOptions(DICT_TYPE.BPM_MODEL_FORM_TYPE)"
          :key="dict.value"
          :value="dict.value"
        >
          {{ dict.label }}
        </el-radio>
      </el-radio-group>
    </el-form-item>
    <el-form-item v-if="modelData.formType === BpmModelFormType.NORMAL" :label="t('bpm.u.liuChengBiaoDan')" prop="formId">
      <el-select v-model="modelData.formId" clearable style="width: 100%">
        <el-option v-for="form in formList" :key="form.id" :label="form.name" :value="form.id" />
      </el-select>
    </el-form-item>
    <el-form-item v-if="modelData.formType === BpmModelFormType.CUSTOM" :label="t('bpm.u.biaoDanTiJiaoLuYou')" prop="formCustomCreatePath">
      <div class="flex max-w-full flex-wrap items-start gap-8px">
      <el-input
        v-model="modelData.formCustomCreatePath"
        class="min-w-200px flex-1"
        :placeholder="t('bpm.u.qingShuRuBiaoDanTiJiaoLuYou')"
      />
      <el-tooltip
        class="item"
        content="自定义表单的提交路径，使用 Vue 的路由地址，例如说：bpm/oa/leave/create.vue"
        effect="light"
        placement="top"
      >
        <Icon icon="ep:question" class="mt-10px flex-shrink-0" />
      </el-tooltip>
      </div>
    </el-form-item>
    <el-form-item v-if="modelData.formType === BpmModelFormType.CUSTOM" :label="t('bpm.u.biaoDanChaKanDiZhi')" prop="formCustomViewPath">
      <div class="flex max-w-full flex-wrap items-start gap-8px">
      <el-input
        v-model="modelData.formCustomViewPath"
        class="min-w-200px flex-1"
        :placeholder="t('bpm.u.qingShuRuBiaoDanChaKanDeZuJianDiZhi')"
      />
      <el-tooltip
        class="item"
        content="自定义表单的查看组件地址，使用 Vue 的组件地址，例如说：bpm/oa/leave/detail.vue"
        effect="light"
        placement="top"
      >
        <Icon icon="ep:question" class="mt-10px flex-shrink-0" />
      </el-tooltip>
      </div>
    </el-form-item>
    <!-- 表单预览 -->
    <div
      v-if="modelData.formType === BpmModelFormType.NORMAL && modelData.formId && formPreview.rule.length > 0"
      class="mt-20px"
    >
      <div class="bpm-form-design__preview-head">
        <span class="bpm-form-design__preview-dot"></span>
        <span class="bpm-form-design__preview-title">表单预览</span>
      </div>
      <form-create
        v-model="formPreview.formData"
        :rule="formPreview.rule"
        :option="formPreview.option"
      />
    </div>
  </el-form>
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import * as FormApi from '@/api/bpm/form'
import { setConfAndFields2 } from '@/utils/formCreate'
import { BpmModelFormType } from '@/utils/constants'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


const props = defineProps({
  formList: {
    type: Array,
    required: true
  }
})

const formRef = ref()

// 创建本地数据副本
const modelData = defineModel<any>()

// 表单预览数据
const formPreview = ref({
  formData: {},
  rule: [],
  option: {
    submitBtn: false,
    resetBtn: false,
    formData: {}
  }
})

// 监听表单ID变化，加载表单数据
watch(
  () => modelData.value.formId,
  async (newFormId) => {
    if (newFormId && modelData.value.formType === BpmModelFormType.NORMAL) {
      const data = await FormApi.getForm(newFormId)
      setConfAndFields2(formPreview.value, data.conf, data.fields)
      // 设置只读
      formPreview.value.rule.forEach((item: any) => {
        item.props = { ...item.props, disabled: true }
      })
    } else {
      formPreview.value.rule = []
    }
  },
  { immediate: true }
)

const rules = {
  formType: [{ required: true, message: '表单类型不能为空', trigger: 'blur' }],
  formId: [{ required: true, message: '流程表单不能为空', trigger: 'blur' }],
  formCustomCreatePath: [{ required: true, message: '表单提交路由不能为空', trigger: 'blur' }],
  formCustomViewPath: [{ required: true, message: '表单查看地址不能为空', trigger: 'blur' }]
}

/** 表单校验 */
const validate = async () => {
  await formRef.value?.validate()
}

defineExpose({
  validate
})
</script>

<style lang="scss" scoped>
.bpm-form-design {
  :deep(.el-form-item) {
    margin-bottom: 20px;
  }

  :deep(.el-form-item__label) {
    margin-bottom: 6px;
    font-size: 13px;
    font-weight: 600;
    color: var(--el-text-color-primary);
  }
}

.bpm-form-design__preview-head {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.bpm-form-design__preview-dot {
  display: inline-block;
  width: 4px;
  height: 16px;
  margin-right: 10px;
  background: var(--el-color-primary);
  border-radius: 2px;
}

.bpm-form-design__preview-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}
</style>
