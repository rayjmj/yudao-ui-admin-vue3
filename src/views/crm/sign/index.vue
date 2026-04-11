<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.sign.signRecord.yeWuLeiXing')" prop="bizType">
        <el-select v-model="queryParams.bizType" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.sign.signRecord.heTongQianShu')" value="contract" />
          <el-option :label="t('crm.ui.sign.signRecord.dingDanQueRen')" value="order" />
          <el-option :label="t('crm.ui.sign.signRecord.shouHuoQueRen')" value="receipt" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('crm.ui.sign.signRecord.qianShuZhuangTai')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.sign.signRecord.daiQianShu')" :value="0" />
          <el-option :label="t('crm.ui.sign.signRecord.qianShuZhong')" :value="1" />
          <el-option :label="t('crm.ui.serviceQuality.recall.list.yiWanCheng')" :value="2" />
          <el-option :label="t('crm.ui.sign.signRecord.yiJuQian')" :value="3" />
          <el-option :label="t('crm.ui.sign.signRecord.yiCheHui')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:electronic-sign-record:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.sign.signRecord.yeWuLeiXing')" align="center" prop="bizType" min-width="120px">
        <template #default="scope">
          <el-tag v-if="scope.row.bizType === 'contract'">合同签署</el-tag>
          <el-tag v-else-if="scope.row.bizType === 'order'" type="success">订单确认</el-tag>
          <el-tag v-else-if="scope.row.bizType === 'receipt'" type="warning">收货确认</el-tag>
          <el-tag v-else type="info">{{ scope.row.bizType }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.sign.list.iD')" align="center" prop="bizId" min-width="100px" />
      <el-table-column :label="t('crm.ui.sign.signRecord.fuWuShang')" align="center" prop="provider" min-width="100px">
        <template #default="scope">
          <span v-if="scope.row.provider === 'esign'">e签宝</span>
          <span v-else-if="scope.row.provider === 'fadada'">法大大</span>
          <span v-else-if="scope.row.provider === 'bestsign'">上上签</span>
          <span v-else>{{ scope.row.provider }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.sign.signRecord.iD')" align="center" prop="flowId" min-width="180px" />
      <el-table-column :label="t('crm.ui.sign.signRecord.qianShuZhuangTai')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.status === 0" type="info">待签署</el-tag>
          <el-tag v-else-if="scope.row.status === 1" type="warning">签署中</el-tag>
          <el-tag v-else-if="scope.row.status === 2" type="success">已完成</el-tag>
          <el-tag v-else-if="scope.row.status === 3" type="danger">已拒签</el-tag>
          <el-tag v-else-if="scope.row.status === 4" type="info">已撤回</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.sign.list.wanChengShiJian')" align="center" prop="completeTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="280px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
                     v-hasPermi="['system:electronic-sign-record:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="primary" v-if="scope.row.documentUrl"
                     @click="handleViewDoc(scope.row.documentUrl)">{{ t('crm.ui.sign.list.chaKanWenJian') }}</el-button>
          <el-button link type="primary" v-if="scope.row.signedUrl"
                     @click="handleViewDoc(scope.row.signedUrl)">{{ t('crm.ui.sign.list.qianShuJian') }}</el-button>
          <el-button link type="success" v-if="scope.row.status === 0"
                     @click="handleSign(scope.row)" v-hasPermi="['system:electronic-sign-record:sign']">{{ t('crm.ui.sign.list.faQiQianShu') }}</el-button>
          <el-button link type="success" v-if="scope.row.status === 1"
                     @click="handleComplete(scope.row)" v-hasPermi="['system:electronic-sign-record:sign']">{{ t('crm.ui.sign.list.wanChengQianShu') }}</el-button>
          <el-button link type="warning" v-if="scope.row.status === 0 || scope.row.status === 1"
                     @click="handleCancel(scope.row)" v-hasPermi="['system:electronic-sign-record:cancel']">{{ t('crm.ui.sign.list.cheHui') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
                     v-hasPermi="['system:electronic-sign-record:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SignRecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { ElectronicSignRecordApi, ElectronicSignRecordVO } from '@/api/system/sign'
import SignRecordForm from './SignRecordForm.vue'

defineOptions({ name: 'SystemElectronicSign' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<ElectronicSignRecordVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, bizType: undefined, status: undefined, provider: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await ElectronicSignRecordApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch (e) {
    console.error('获取电子签章记录失败', e)
  } finally {
    loading.value = false
  }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleViewDoc = (url: string) => { window.open(url, '_blank') }

const handleSign = async (row: ElectronicSignRecordVO) => {
  try {
    await message.confirm('确认发起签署流程？')
    await ElectronicSignRecordApi.sign(row.id)
    message.success('已发起签署')
    await getList()
  } catch {}
}

const handleComplete = async (row: ElectronicSignRecordVO) => {
  try {
    await message.confirm('确认标记为签署完成？')
    await ElectronicSignRecordApi.complete(row.id)
    message.success('已标记完成')
    await getList()
  } catch {}
}

const handleCancel = async (row: ElectronicSignRecordVO) => {
  try {
    await message.confirm('确认撤回该签署？')
    await ElectronicSignRecordApi.cancel(row.id)
    message.success('已撤回')
    await getList()
  } catch {}
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await ElectronicSignRecordApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(() => getList())
</script>
