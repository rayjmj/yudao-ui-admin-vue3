<template>
  <div>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="68px">
      <el-form-item :label="t('crm.ui.doctor.list.keHu')" prop="customerId">
        <GenericRemoteIdSelect
          v-model="queryParams.customerId"
          class="!w-240px"
          :placeholder="t('crm.ui.business.business.qingXuanZeKeHu')"
          :build-params="(kw) => ({ name: kw || undefined })"
          :load-page="CustomerApi.getCustomerPage"
          :load-one="CustomerApi.getCustomer"
          :label-formatter="(c) => c.name"
        />
      </el-form-item>
      <el-form-item :label="t('crm.ui.doctor.doctor.yiShiXingMing')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('crm.ui.doctor.doctor.qingShuRuYiShiXingMing')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.doctor.doctor.kOL')" prop="kolLevel">
        <el-select v-model="queryParams.kolLevel" :placeholder="t('crm.ui.doctor.list.kOL')" clearable class="!w-240px">
          <el-option :label="t('crm.ui.doctor.doctor.guoJiaJi')" :value="1" />
          <el-option :label="t('crm.ui.doctor.doctor.shengJi')" :value="2" />
          <el-option :label="t('crm.ui.doctor.doctor.quYuJi')" :value="3" />
          <el-option :label="t('crm.ui.doctor.doctor.puTong')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:doctor:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.doctor.doctor.yiShiXingMing')" align="center" prop="name" min-width="120px" />
      <el-table-column :label="t('crm.ui.doctor.doctor.suoShuKeHu')" align="center" prop="customerName" min-width="160px" />
      <el-table-column :label="t('crm.ui.doctor.doctor.suoShuKeShi')" align="center" prop="departmentName" min-width="120px" />
      <el-table-column :label="t('crm.ui.doctor.doctor.zhiCheng')" align="center" prop="title" min-width="120px" />
      <el-table-column :label="t('crm.ui.doctor.doctor.zhuanYeFangXiang')" align="center" prop="specialty" min-width="140px" />
      <el-table-column :label="t('crm.ui.doctor.doctor.kOL')" align="center" prop="kolLevel" min-width="100px">
        <template #default="scope">
          <el-tag v-if="scope.row.kolLevel === 1" type="danger">国家级</el-tag>
          <el-tag v-else-if="scope.row.kolLevel === 2" type="warning">省级</el-tag>
          <el-tag v-else-if="scope.row.kolLevel === 3">区域级</el-tag>
          <el-tag v-else type="info">普通</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.doctor.doctor.peiXunRenZheng')" align="center" prop="trainingCertified" min-width="100px">
        <template #default="scope">
          <el-tag :type="scope.row.trainingCertified ? 'success' : 'info'">
            {{ scope.row.trainingCertified ? '已认证' : '未认证' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:doctor:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:doctor:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <DoctorForm ref="formRef" @success="getList" />
  </div>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { DoctorApi, DoctorVO } from '@/api/crm/doctor'
import * as CustomerApi from '@/api/crm/customer'
import GenericRemoteIdSelect from '@/components/RemoteSelect/GenericRemoteIdSelect.vue'
import DoctorForm from './DoctorForm.vue'

defineOptions({ name: 'CrmDoctor' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<DoctorVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, customerId: undefined, name: undefined, kolLevel: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await DoctorApi.getPage(queryParams)
    list.value = data.list
    total.value = data.total
  } catch {} finally { loading.value = false }
}

const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryFormRef.value.resetFields(); handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await DoctorApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => {
  await getList()
})
</script>
