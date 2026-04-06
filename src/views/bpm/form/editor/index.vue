<template>
  <ContentWrap :body-style="{ padding: '0px' }" class="!mb-0">
    <!-- 表单设计器 -->
    <div
      class="h-[calc(100vh-var(--top-tool-height)-var(--tags-view-height)-var(--app-content-padding)-var(--app-content-padding)-2px)]"
    >
      <fc-designer class="my-designer" ref="designer" :config="designerConfig">
        <template #handle>
          <el-button size="small" type="success" plain @click="handleSave">
            <Icon class="mr-5px" icon="ep:plus" />
            {{ t('pageLabels.pfadf24dbc5') }}
          </el-button>
        </template>
      </fc-designer>
    </div>
  </ContentWrap>

  <!-- 表单保存的弹窗 -->
  <Dialog v-model="dialogVisible" :title="t('pageLabels.p395347c201')" width="600">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="80px">
      <el-form-item :label="t('pageLabels.pe3f3073e05')" prop="name">
        <el-input v-model="formData.name" :placeholder="t('pageLabels.p80f67d598a')" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
            :key="dict.value"
            :value="dict.value"
          >
            {{ dict.label }}
          </el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item :label="t('pageLabels.pe0361480e3')" prop="remark">
        <el-input v-model="formData.remark" :placeholder="t('pageLabels.p57e709d957')" type="textarea" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">{{ t('pageLabels.p31f9d85693') }}</el-button>
      <el-button @click="dialogVisible = false">{{ t('pageLabels.pd54aeadcbe') }}</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { CommonStatusEnum } from '@/utils/constants'
import * as FormApi from '@/api/bpm/form'
import FcDesigner from '@form-create/designer'
import { encodeConf, setConfAndFields } from '@/utils/formCreate'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useFormCreateDesigner } from '@/components/FormCreate'
import { useRoute } from 'vue-router'

defineOptions({ name: 'BpmFormEditor' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息
const route = useRoute() // 路由
const { push, currentRoute } = useRouter() // 路由
const { query } = useRoute() // 路由信息
const { delView } = useTagsViewStore() // 视图操作

/** 多语言配置：设计器里用 JSON 字符串展示/编辑，保存时转为对象写入 formFields */
const I18N_APPEND_FIELDS = [
  'formCreateTitleI18n',
  'formCreateProps>placeholderI18n',
  'formCreateOptionsI18n'
]

const designerConfig = ref({
  switchType: [],
  autoActive: true,
  useTemplate: false,
  formOptions: {
    form: { labelWidth: '100px' }
  },
  fieldReadonly: false,
  hiddenDragMenu: false,
  hiddenDragBtn: false,
  hiddenMenu: [],
  hiddenItem: [],
  hiddenItemConfig: {},
  disabledItemConfig: {},
  showSaveBtn: false,
  showConfig: true,
  showBaseForm: true,
  showControl: true,
  showPropsForm: true,
  showEventForm: true,
  showValidateForm: true,
  showFormConfig: true,
  showInputData: true,
  showDevice: true,
  appendConfigData: I18N_APPEND_FIELDS,
  baseRule: {
    prepend: true,
    rule() {
      return [
        {
          type: 'input',
          field: 'formCreateTitleI18n',
          title: '多语言-标签(JSON)',
          props: {
            type: 'textarea',
            placeholder: '{"zh":"中文","en":"English","ja":"日本語"}'
          }
        },
        {
          type: 'input',
          field: 'formCreateProps>placeholderI18n',
          title: '多语言-占位符(JSON)',
          props: {
            type: 'textarea',
            placeholder: '{"zh":"请选择","en":"Please select","ja":"選択してください"}'
          }
        },
        {
          type: 'input',
          field: 'formCreateOptionsI18n',
          title: '多语言-选项(JSON)',
          props: {
            type: 'textarea',
            placeholder: '[{"value":"事假","labelI18n":{"zh":"事假","en":"Personal leave","ja":"私用休暇"}}]'
          }
        }
      ]
    }
  }
})
const designer = ref() // 表单设计器
const { init } = useFormCreateDesigner(designer) // 表单设计器增强
const dialogVisible = ref(false) // 弹窗是否展示
const formLoading = ref(false) // 表单的加载中：提交的按钮禁用
const formData = ref({
  name: '',
  status: CommonStatusEnum.ENABLE,
  remark: ''
})
const formRules = reactive({
  name: [{ required: true, message: '表单名不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '开启状态不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 处理保存按钮 */
const handleSave = () => {
  dialogVisible.value = true
}

/**
 * 将设计器中的多语言 JSON 字符串转为对象，并合并 optionsI18n 到 props.options，供后端解析
 */
function normalizeRulesForSave(rules: any[]): any[] {
  return rules.map((r) => {
    const rule = { ...r }
    if (typeof rule.titleI18n === 'string' && rule.titleI18n) {
      try {
        rule.titleI18n = JSON.parse(rule.titleI18n)
      } catch {
        rule.titleI18n = undefined
      }
    }
    if (rule.props) {
      rule.props = { ...rule.props }
      if (typeof rule.props.placeholderI18n === 'string' && rule.props.placeholderI18n) {
        try {
          rule.props.placeholderI18n = JSON.parse(rule.props.placeholderI18n)
        } catch {
          rule.props.placeholderI18n = undefined
        }
      }
      if (rule.optionsI18n) {
        try {
          const arr = typeof rule.optionsI18n === 'string' ? JSON.parse(rule.optionsI18n) : rule.optionsI18n
          if (Array.isArray(arr) && rule.props.options) {
            const opts = rule.props.options as Array<{ value?: string; label?: string; labelI18n?: Record<string, string> }>
            arr.forEach((item: { value?: string; labelI18n?: Record<string, string> }) => {
              const opt = opts.find((o) => String(o?.value) === String(item?.value))
              if (opt && item?.labelI18n) opt.labelI18n = item.labelI18n
            })
          }
        } catch (_) {}
        delete rule.optionsI18n
      }
    }
    return rule
  })
}

/**
 * 将后端返回的多语言对象转为设计器可编辑的 JSON 字符串（含 optionsI18n）
 */
function normalizeRulesForLoad(rules: any[]): any[] {
  return rules.map((r) => {
    const rule = { ...r }
    if (rule.titleI18n && typeof rule.titleI18n === 'object') {
      rule.titleI18n = JSON.stringify(rule.titleI18n, null, 2)
    }
    if (rule.props) {
      rule.props = { ...rule.props }
      if (rule.props.placeholderI18n && typeof rule.props.placeholderI18n === 'object') {
        rule.props.placeholderI18n = JSON.stringify(rule.props.placeholderI18n, null, 2)
      }
      if (Array.isArray(rule.props.options)) {
        const hasI18n = rule.props.options.some((o: any) => o && o.labelI18n)
        if (hasI18n) {
          rule.optionsI18n = JSON.stringify(
            rule.props.options
              .filter((o: any) => o && (o.value !== undefined || o.label !== undefined))
              .map((o: any) => ({ value: o.value ?? o.label, labelI18n: o.labelI18n || {} })),
            null,
            2
          )
        }
      }
    }
    return rule
  })
}

/** 提交表单 */
const submitForm = async () => {
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  formLoading.value = true
  try {
    const data = formData.value as FormApi.FormVO
    data.conf = encodeConf(designer)
    const rawRule = JSON.parse((designer.value as any).getJson())
    const normalized = normalizeRulesForSave(rawRule)
    data.fields = normalized.map((item: any) => JSON.stringify(item))
    if (!data.id) {
      await FormApi.createForm(data)
      message.success(t('common.createSuccess'))
    } else {
      await FormApi.updateForm(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    close()
  } finally {
    formLoading.value = false
  }
}
/** 关闭按钮 */
const close = () => {
  delView(unref(currentRoute))
  push('/bpm/manager/form')
}

/** 初始化 **/
onMounted(async () => {
  await init()
  const id = query.id as unknown as number
  if (!id) return
  const data = await FormApi.getForm(id)
  formData.value = data
  setConfAndFields(designer, data.conf, data.fields)
  await nextTick()
  // 将多语言对象转为 JSON 字符串，便于在设计器右侧配置中编辑
  const rawRule = JSON.parse((designer.value as any).getJson())
  const forDisplay = normalizeRulesForLoad(rawRule)
  ;(designer.value as any).setRule(forDisplay)

  if (route.query.type !== 'copy') return
  const { id: _foo, ...copied } = data
  formData.value = copied
  formData.value.name += '_copy'
})
</script>

<style>
.my-designer {
  ._fc-l,
  ._fc-m,
  ._fc-r {
    border-top: none;
  }
}
</style>
