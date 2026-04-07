<template>
  <ContentWrap>
    <div class="max-w-2xl mx-auto py-8">
      <h2 class="text-lg font-bold mb-2">{{ t('bpm.init.crmCompliance.title') }}</h2>
      <p class="text-gray-500 text-sm mb-6">
        {{ t('bpm.init.crmCompliance.description') }}
      </p>
      <el-alert v-if="resultLog.length > 0" type="info" :closable="false" class="mb-4" show-icon>
        <template #title>{{ t('bpm.init.execResult') }}</template>
        <pre class="text-xs whitespace-pre-wrap mt-2">{{ resultLog }}</pre>
      </el-alert>
      <div class="flex gap-3">
        <el-button type="primary" :loading="loading" @click="runInit">{{
          t('bpm.init.crmCompliance.initButton')
        }}</el-button>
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
  CRM_COMPLIANCE_CATEGORY,
  CRM_COMPLIANCE_FORMS,
  CRM_COMPLIANCE_MODELS,
  getMinimalBpmnXml
} from './crmComplianceSeedData'
import { BpmModelFormType, BpmModelType } from '@/utils/constants'

defineOptions({ name: 'BpmInitCrmCompliance' })

const { t } = useI18n()

const message = useMessage()
const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const resultLog = ref('')

function log(msg: string) { resultLog.value += `[${new Date().toLocaleTimeString()}] ${msg}\n` }

function parseId(res: unknown): number {
  if (res == null) return NaN
  if (typeof res === 'number' && !Number.isNaN(res)) return res
  if (typeof res === 'string') { const n = Number(res); return Number.isNaN(n) ? NaN : n }
  if (typeof res === 'object') {
    const o = res as Record<string, unknown>
    if (typeof o.id === 'number') return o.id
    if (o.data !== undefined) {
      const d = o.data
      if (typeof d === 'number') return d
      if (typeof d === 'string') { const n = Number(d); return Number.isNaN(n) ? NaN : n }
      if (typeof d === 'object' && d != null && 'id' in d) return (d as { id: number }).id
    }
  }
  return NaN
}

async function runInit() {
  const currentUserId = userStore.getUser?.id
  if (!currentUserId) {
    message.error(t('bpm.init.loginRequired'))
    return
  }
  loading.value = true; resultLog.value = ''
  try {
    const categories = await CategoryApi.getCategorySimpleList()
    const existingCat = (categories || []).find((c: { code: string }) => c.code === CRM_COMPLIANCE_CATEGORY.code) as { id: number; code: string } | undefined
    if (existingCat) {
      try { await CategoryApi.updateCategory({ ...CRM_COMPLIANCE_CATEGORY, id: existingCat.id } as any); log(`分类「${CRM_COMPLIANCE_CATEGORY.name}」已存在，已更新多语言字段`) }
      catch (e: any) { log(`分类「${CRM_COMPLIANCE_CATEGORY.name}」已存在，更新多语言失败：${e?.message ?? e}`) }
    } else {
      await CategoryApi.createCategory(CRM_COMPLIANCE_CATEGORY as any)
      log(`已创建分类：${CRM_COMPLIANCE_CATEGORY.name}（code=${CRM_COMPLIANCE_CATEGORY.code}）`)
    }

    const formPage = await FormApi.getFormPage({ pageNo: 1, pageSize: 100 })
    const existingForms = (formPage?.list ?? formPage ?? []) as { id: number; name: string }[]
    const formIds: number[] = []
    for (const form of CRM_COMPLIANCE_FORMS) {
      const found = existingForms.find((f: { name: string }) => f.name === form.name)
      if (found) {
        formIds.push(found.id)
        try { await FormApi.updateForm({ ...form, id: found.id } as FormApi.FormVO); log(`表单「${form.name}」已存在，已更新字段多语言，id=${found.id}`) }
        catch (e: any) { log(`表单「${form.name}」已存在，更新字段失败：${e?.message ?? e}，复用 id=${found.id}`) }
      } else {
        const res = await FormApi.createForm(form as FormApi.FormVO)
        const id = parseId(res); formIds.push(id); log(`已创建表单：${form.name}，id=${id}`)
      }
    }

    const modelList = (await ModelApi.getModelList(undefined)) ?? []
    const existingByKey = new Map((modelList as { key: string; id: string | number }[]).map((m) => [m.key, m.id]))
    for (let i = 0; i < CRM_COMPLIANCE_MODELS.length; i++) {
      const meta = CRM_COMPLIANCE_MODELS[i]
      const existingId = existingByKey.get(meta.key)
      if (existingId != null) {
        const formId = formIds[meta.formIndex]
        const formName = CRM_COMPLIANCE_FORMS[meta.formIndex].name
        try {
          await ModelApi.updateModel({
            id: existingId as any,
            key: meta.key,
            name: meta.name,
            description: `CRM合规-${meta.name}`,
            nameI18n: meta.nameI18n,
            descriptionI18n: meta.descriptionI18n,
            category: CRM_COMPLIANCE_CATEGORY.code,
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
          log(`流程模型「${meta.name}」已存在，已更新多语言字段`)
        } catch (e: any) {
          log(`更新多语言失败 ${meta.name}：${e?.message ?? e}`)
        }
        continue
      }
      const formId = formIds[meta.formIndex]
      const formName = CRM_COMPLIANCE_FORMS[meta.formIndex].name
      const bpmnXml = getMinimalBpmnXml(meta.key, meta.name, formId)
      const modelData: any = {
        key: meta.key, name: meta.name, description: `CRM合规-${meta.name}`,
        nameI18n: meta.nameI18n, descriptionI18n: meta.descriptionI18n,
        category: CRM_COMPLIANCE_CATEGORY.code, formType: BpmModelFormType.NORMAL,
        formId, formName, formCustomCreatePath: '', formCustomViewPath: '',
        type: BpmModelType.BPMN, status: 0, remark: formName, bpmnXml,
        visible: true, startUserType: 0, managerUserIds: [currentUserId]
      }
      const createRes = await ModelApi.createModel(modelData)
      const modelId = parseId(createRes)
      log(`已创建流程模型：${meta.name}（key=${meta.key}），id=${modelId}`)
      if (Number.isNaN(modelId) || modelId <= 0) { log(`跳过发布 ${meta.name}`); continue }
      try { await ModelApi.deployModel(modelId); log(`已发布流程：${meta.name}`) }
      catch (e: any) { log(`发布失败 ${meta.name}：${e?.message ?? e}`) }
    }
    message.success(t('bpm.init.crmCompliance.success'))
  } catch (e: any) {
    log(`错误：${e?.message ?? String(e)}`)
    message.error(e?.message ?? t('bpm.init.initFailed'))
  }
  finally { loading.value = false }
}

function goToForm() { router.push('/bpm/manager/form') }
function goToModel() { router.push('/bpm/manager/model') }
</script>
