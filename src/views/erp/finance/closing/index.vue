<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('erp.ui.finance.budget.budget.kuaiJiNianDu')" prop="fiscalYearId">
        <el-select v-model="queryParams.fiscalYearId" :placeholder="t('erp.ui.finance.budget.budget.qingXuanZeKuaiJiNianDu')" clearable class="!w-240px" @change="onYearChange">
          <el-option v-for="item in yearList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('erp.ui.finance.closing.list.kuaiJiQiJian')" prop="fiscalPeriodId">
        <el-select v-model="queryParams.fiscalPeriodId" :placeholder="t('erp.ui.finance.closing.list.qingXuanZeKuaiJiQiJian')" clearable class="!w-240px">
          <el-option v-for="item in periodList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="handleExecuteClosing"
          v-hasPermi="['erp:finance-report:period-closing']"
          :loading="closingLoading"
          :disabled="!queryParams.fiscalYearId || !queryParams.fiscalPeriodId"
        >
          <Icon icon="ep:finished" class="mr-5px" /> {{ t('erp.ui.finance.closing.list.zhiXingQiMoJieZhuan') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-row :gutter="20">
      <el-col :span="16">
        <el-card shadow="never">
          <template #header>
            <span style="font-weight: bold">期末结转说明</span>
          </template>
          <el-descriptions :column="1" border>
            <el-descriptions-item :label="t('erp.ui.finance.closing.list.jieZhuanFanWei')">损益类科目(第5类)的本期发生额</el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.closing.list.muBiaoKeMu')">本年利润科目</el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.closing.list.shengChengPingZheng')">系统将自动生成一张转账凭证，将所有损益科目余额结转</el-descriptions-item>
            <el-descriptions-item :label="t('erp.ui.finance.closing.list.qianTiTiaoJian')">所选期间内所有凭证必须已审核</el-descriptions-item>
          </el-descriptions>
          <el-alert type="warning" :closable="false" style="margin-top: 15px">
            <template #title>
              <span>执行结转前请确认：</span>
            </template>
            <template #default>
              <ul style="margin: 5px 0; padding-left: 20px">
                <li>该期间内所有记账凭证已完成审核</li>
                <li>该期间的银行流水已完成对账</li>
                <li>各科目余额已核对无误</li>
              </ul>
            </template>
          </el-alert>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="never">
          <template #header>
            <span style="font-weight: bold">结转结果</span>
          </template>
          <el-empty v-if="!closingResult" description="请选择会计期间后执行结转" :image-size="80" />
          <div v-else style="text-align: center; padding: 20px 0">
            <el-result
              :icon="closingResult.success ? 'success' : 'error'"
              :title="t('erp.ui.finance.closing.list.closingResultSuccess')"
              :sub-title="closingResult.message"
              style="padding: 0" />
            <el-button
              v-if="closingResult.success && closingResult.entryId"
              type="primary"
              link
              @click="goToJournalEntry(closingResult.entryId)"
              style="margin-top: 10px"
            >
              {{ t('erp.ui.finance.closing.list.chaKanShengChengDePingZheng') }}
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </ContentWrap>
</template>

<script setup lang="ts">
import { PeriodClosingApi } from '@/api/erp/finance/closing'
import { FiscalYearApi } from '@/api/erp/finance/fiscalyear'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()


defineOptions({ name: 'ErpPeriodClosing' })

const message = useMessage()
const router = useRouter()

const yearList = ref<any[]>([])
const periodList = ref<any[]>([])
const closingLoading = ref(false)
const closingResult = ref<any>(null)
const queryParams = reactive({ fiscalYearId: undefined as any, fiscalPeriodId: undefined as any })

const onYearChange = async (yearId: number) => {
  queryParams.fiscalPeriodId = undefined
  closingResult.value = null
  if (yearId) { periodList.value = await FiscalYearApi.getPeriodList(yearId) }
  else { periodList.value = [] }
}

const handleExecuteClosing = async () => {
  if (!queryParams.fiscalYearId || !queryParams.fiscalPeriodId) {
    message.warning('请先选择会计年度和期间')
    return
  }
  try {
    await message.confirm('确认执行期末结转？此操作将自动生成结转凭证，请确保所有凭证已审核。')
    closingLoading.value = true
    closingResult.value = null
    const entryId = await PeriodClosingApi.executePeriodClosing({
      fiscalYearId: queryParams.fiscalYearId,
      fiscalPeriodId: queryParams.fiscalPeriodId
    })
    closingResult.value = { success: true, message: '期末结转完成，已自动生成结转凭证。', entryId }
    message.success('期末结转成功')
  } catch (e: any) {
    closingResult.value = { success: false, message: e.message || '结转失败，请检查期间凭证是否全部审核' }
  } finally { closingLoading.value = false }
}

const goToJournalEntry = (id: number) => {
  router.push({ name: 'ErpJournalEntry' })
}

onMounted(async () => { yearList.value = await FiscalYearApi.getFiscalYearSimpleList() })
</script>
