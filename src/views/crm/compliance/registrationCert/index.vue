<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" ref="queryFormRef" :inline="true" label-width="auto">
      <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeZhengBianHao')" prop="certNo">
        <el-input v-model="queryParams.certNo" :placeholder="t('crm.ui.compliance.registrationCert.registrationCert.qingShuRuZhuCeZhengBianHao')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('crm.ui.compliance.registrationCert.registrationCert.qiXieFenLei')" prop="deviceClass">
        <el-select v-model="queryParams.deviceClass" :placeholder="t('common.selectText')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_REGISTRATION_CERT_DEVICE_CLASS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('crm.ui.compliance.dealerQualification.list.qingXuanZeZhuangTai')" clearable class="!w-240px">
          <el-option v-for="dict in getIntDictOptions(DICT_TYPE.CRM_REGISTRATION_CERT_STATUS)" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> {{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> {{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['crm:registration-cert:create']">
          <Icon icon="ep:plus" class="mr-5px" /> {{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true" table-layout="auto">
      <el-table-column :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeZhengBianHao')" align="center" prop="certNo" min-width="180px" />
      <el-table-column :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeZhengMingCheng')" align="center" prop="certName" min-width="200px" />
      <el-table-column :label="t('crm.ui.compliance.registrationCert.registrationCert.qiXieFenLei')" align="center" prop="deviceClass" min-width="100px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_REGISTRATION_CERT_DEVICE_CLASS" :value="scope.row.deviceClass" />
        </template>
      </el-table-column>
      <el-table-column :label="t('crm.ui.compliance.registrationCert.registrationCert.zhuCeRen')" align="center" prop="registrant" min-width="140px" />
      <el-table-column :label="t('crm.ui.compliance.registrationCert.registrationCert.shengChanQiYe')" align="center" prop="manufacturer" min-width="140px" />
      <el-table-column :label="t('crm.ui.compliance.dealerQualification.list.youXiaoQi')" align="center" min-width="200px">
        <template #default="scope">
          {{ scope.row.validFrom }} ~ {{ scope.row.validTo }}
        </template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100px">
        <template #default="scope">
          <dict-tag :type="DICT_TYPE.CRM_REGISTRATION_CERT_STATUS" :value="scope.row.status" />
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="180px" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150px" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['crm:registration-cert:update']">{{ t('common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['crm:registration-cert:delete']">{{ t('common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <RegistrationCertForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { RegistrationCertApi, RegistrationCertVO } from '@/api/crm/compliance/registrationCert'
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import RegistrationCertForm from './RegistrationCertForm.vue'

defineOptions({ name: 'ComplianceRegistrationCert' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const list = ref<RegistrationCertVO[]>([])
const total = ref(0)
const queryParams = reactive({ pageNo: 1, pageSize: 10, certNo: undefined, deviceClass: undefined, status: undefined })
const queryFormRef = ref()

const getList = async () => {
  loading.value = true
  try {
    const data = await RegistrationCertApi.getPage(queryParams)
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
    await RegistrationCertApi.delete(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

onMounted(async () => { await getList() })
</script>
