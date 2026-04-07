<template>
  <ContentWrap>
    <div class="max-w-2xl mx-auto py-8">
      <h2 class="text-lg font-bold mb-2">{{ t('bpm.init.attendance.title') }}</h2>
      <p class="text-gray-500 text-sm mb-6">
        {{ t('bpm.init.attendance.description') }}
      </p>
      <el-alert
        v-if="resultLog.length > 0"
        type="info"
        :closable="false"
        class="mb-4"
        show-icon
      >
        <template #title>{{ t('bpm.init.execResult') }}</template>
        <pre class="text-xs whitespace-pre-wrap mt-2">{{ resultLog }}</pre>
      </el-alert>
      <div class="flex gap-3">
        <el-button type="primary" :loading="loading" @click="runInit">
          {{ t('bpm.init.attendance.initButton') }}
        </el-button>
        <el-button @click="goToForm">{{ t('bpm.init.goForm') }}</el-button>
        <el-button @click="goToModel">{{ t('bpm.init.goModel') }}</el-button>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useMessage } from '@/hooks/web/useMessage'
import { useUserStore } from '@/store/modules/user'
import { CategoryApi } from '@/api/bpm/category'
import * as FormApi from '@/api/bpm/form'
import * as ModelApi from '@/api/bpm/model'
import {
  ATTENDANCE_CATEGORY,
  ATTENDANCE_FORMS,
  ATTENDANCE_MODELS,
  getMinimalBpmnXml
} from './attendanceSeedData'
import { BpmModelFormType, BpmModelType } from '@/utils/constants'

defineOptions({ name: 'BpmInitAttendance' })

const { t } = useI18n()

const message = useMessage()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const resultLog = ref('')

function log(msg: string) {
  resultLog.value += `[${new Date().toLocaleTimeString()}] ${msg}\n`
}

/** 从 create 接口返回值中解析 id（兼容 { id }、{ data }、{ data: { id } }、直接数字；data 可能为数字或字符串） */
function parseId(res: unknown): number {
  if (res == null) return NaN
  if (typeof res === 'number' && !Number.isNaN(res)) return res
  if (typeof res === 'string') {
    const n = Number(res)
    return Number.isNaN(n) ? NaN : n
  }
  if (typeof res === 'object') {
    const o = res as Record<string, unknown>
    if (typeof o.id === 'number') return o.id
    if (o.data !== undefined) {
      const d = o.data
      if (typeof d === 'number') return d
      if (typeof d === 'string') {
        const n = Number(d)
        return Number.isNaN(n) ? NaN : n
      }
      if (typeof d === 'object' && d != null && 'id' in d) return (d as { id: number }).id
    }
  }
  return NaN
}

async function runInit() {
  const currentUserId = userStore.getUser?.id
  if (!currentUserId) {
    message.error(t('bpm.init.loginRequiredAsManager'))
    return
  }
  loading.value = true
  resultLog.value = ''
  try {
    // 1) 分类：已存在则跳过
    const categories = await CategoryApi.getCategorySimpleList()
    const existingCat = (categories || []).find((c: { code: string }) => c.code === ATTENDANCE_CATEGORY.code) as { id: number; code: string } | undefined
    if (existingCat) {
      try {
        await CategoryApi.updateCategory({ ...ATTENDANCE_CATEGORY, id: existingCat.id } as any)
        log(`分类「${ATTENDANCE_CATEGORY.name}」已存在，已更新多语言字段`)
      } catch (e: any) {
        log(`分类「${ATTENDANCE_CATEGORY.name}」已存在，更新多语言失败：${e?.message ?? e}`)
      }
    } else {
      await CategoryApi.createCategory(ATTENDANCE_CATEGORY as any)
      log(`已创建分类：${ATTENDANCE_CATEGORY.name}（code=${ATTENDANCE_CATEGORY.code}）`)
    }

    // 2) 表单：按名称查现有列表，存在则复用 id，否则新建
    const formPage = await FormApi.getFormPage({ pageNo: 1, pageSize: 100 })
    const existingForms = (formPage?.list ?? formPage ?? []) as { id: number; name: string }[]
    const formIds: number[] = []
    for (const form of ATTENDANCE_FORMS) {
      const found = existingForms.find((f: { name: string }) => f.name === form.name)
      if (found) {
        formIds.push(found.id)
        // 更新表单字段（补全多语言）
        try {
          await FormApi.updateForm({ ...form, id: found.id } as FormApi.FormVO)
          log(`表单「${form.name}」已存在，已更新字段多语言，id=${found.id}`)
        } catch (e: any) {
          log(`表单「${form.name}」已存在，更新字段失败：${e?.message ?? e}，复用 id=${found.id}`)
        }
      } else {
        const res = await FormApi.createForm(form as FormApi.FormVO)
        const id = parseId(res)
        formIds.push(id)
        log(`已创建表单：${form.name}，id=${id}`)
      }
    }

    // 3) 模型：按 key 查现有列表，已存在则跳过创建与发布，否则新建并发布
    const modelList = (await ModelApi.getModelList(undefined)) ?? []
    const existingByKey = new Map((modelList as { key: string; id: string | number }[]).map((m) => [m.key, m.id]))
    for (let i = 0; i < ATTENDANCE_MODELS.length; i++) {
      const meta = ATTENDANCE_MODELS[i]
      const existingId = existingByKey.get(meta.key)
      if (existingId != null) {
        // 已存在：补全多语言（须与 BpmModelSaveReqVO 校验一致：key、formType、managerUserIds 等必填）
        const formId = formIds[meta.formIndex]
        const formName = ATTENDANCE_FORMS[meta.formIndex].name
        try {
          await ModelApi.updateModel({
            id: existingId as any,
            key: meta.key,
            name: meta.name,
            description: `考勤-${meta.name}`,
            nameI18n: (meta as any).nameI18n,
            descriptionI18n: (meta as any).descriptionI18n,
            category: ATTENDANCE_CATEGORY.code,
            formType: BpmModelFormType.NORMAL,
            formId,
            formName,
            formCustomCreatePath: '',
            formCustomViewPath: '',
            type: BpmModelType.BPMN,
            visible: true,
            startUserType: 0,
            managerUserIds: [currentUserId]
          } as any)
          log(`流程模型「${meta.name}」（key=${meta.key}）已存在，已更新多语言字段`)
        } catch (e: any) {
          log(`更新多语言失败 ${meta.name}：${e?.message ?? e}`)
        }
        continue
      }
      const formId = formIds[meta.formIndex]
      const formName = ATTENDANCE_FORMS[meta.formIndex].name
      const bpmnXml = getMinimalBpmnXml(meta.key, meta.name, formId)
      const modelData: any = {
        key: meta.key,
        name: meta.name,
        description: `考勤-${meta.name}`,
        nameI18n: (meta as any).nameI18n,
        descriptionI18n: (meta as any).descriptionI18n,
        category: ATTENDANCE_CATEGORY.code,
        formType: BpmModelFormType.NORMAL,
        formId,
        formName,
        formCustomCreatePath: '',
        formCustomViewPath: '',
        type: BpmModelType.BPMN,
        status: 0,
        remark: formName,
        bpmnXml,
        visible: true,
        startUserType: 0,
        managerUserIds: [currentUserId]
      }
      const createRes = await ModelApi.createModel(modelData)
      const modelId = parseId(createRes)
      log(`已创建流程模型：${meta.name}（key=${meta.key}），id=${modelId}`)
      if (Number.isNaN(modelId) || modelId <= 0) {
        log(`跳过发布 ${meta.name}：无法获取模型 id，请检查 create 接口返回`)
        continue
      }
      try {
        await ModelApi.deployModel(modelId)
        log(`已发布流程：${meta.name}`)
      } catch (e: any) {
        log(`发布失败 ${meta.name}：${e?.message ?? e}`)
      }
    }
    message.success(t('bpm.init.attendance.success'))
  } catch (e: any) {
    log(`错误：${e?.message ?? String(e)}`)
    message.error(e?.message ?? t('bpm.init.initFailed'))
  } finally {
    loading.value = false
  }
}

function goToForm() {
  router.push('/bpm/manager/form')
}

function goToModel() {
  router.push('/bpm/manager/model')
}
</script>
