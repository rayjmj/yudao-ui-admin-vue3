<template>
  <ContentWrap>
    <div class="max-w-2xl mx-auto py-8">
      <h2 class="text-lg font-bold mb-2">考勤审批流程初始化</h2>
      <p class="text-gray-500 text-sm mb-6">
        一键创建「考勤申请」分类、五个流程表单（请假/出差/加班/补卡/外出）及对应流程模型，并发布。执行前请确认当前环境可访问 BPM 接口。
      </p>
      <el-alert
        v-if="resultLog.length > 0"
        type="info"
        :closable="false"
        class="mb-4"
        show-icon
      >
        <template #title>执行结果</template>
        <pre class="text-xs whitespace-pre-wrap mt-2">{{ resultLog }}</pre>
      </el-alert>
      <div class="flex gap-3">
        <el-button type="primary" :loading="loading" @click="runInit">
          一键初始化考勤流程
        </el-button>
        <el-button @click="goToForm">前往流程表单</el-button>
        <el-button @click="goToModel">前往流程模型</el-button>
      </div>
    </div>
  </ContentWrap>
</template>
<script lang="ts" setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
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
    message.error('请先登录，初始化需要当前用户作为流程管理员')
    return
  }
  loading.value = true
  resultLog.value = ''
  try {
    // 1) 分类：已存在则跳过
    const categories = await CategoryApi.getCategorySimpleList()
    const hasAttendance = (categories || []).some((c: { code: string }) => c.code === ATTENDANCE_CATEGORY.code)
    if (hasAttendance) {
      log(`分类「${ATTENDANCE_CATEGORY.name}」已存在，跳过创建`)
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
        log(`表单「${form.name}」已存在，复用 id=${found.id}`)
      } else {
        const res = await FormApi.createForm(form as FormApi.FormVO)
        const id = parseId(res)
        formIds.push(id)
        log(`已创建表单：${form.name}，id=${id}`)
      }
    }

    // 3) 模型：按 key 查现有列表，已存在则跳过创建与发布，否则新建并发布
    const modelList = (await ModelApi.getModelList(undefined)) ?? []
    const existingByKey = new Map((modelList as { key: string; id: number }[]).map((m) => [m.key, m.id]))
    for (let i = 0; i < ATTENDANCE_MODELS.length; i++) {
      const meta = ATTENDANCE_MODELS[i]
      const existingId = existingByKey.get(meta.key)
      if (existingId != null) {
        log(`流程模型「${meta.name}」（key=${meta.key}）已存在，跳过创建与发布`)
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
    message.success('考勤流程初始化完成')
  } catch (e: any) {
    log(`错误：${e?.message ?? String(e)}`)
    message.error(e?.message ?? '初始化失败')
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
