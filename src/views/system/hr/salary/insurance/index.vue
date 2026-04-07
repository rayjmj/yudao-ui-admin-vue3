<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('hr.salary.insurance.name')" prop="name">
        <el-input v-model="queryParams.name" :placeholder="t('hr.salary.insurance.cityPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('hr.salary.insurance.city')" prop="city">
        <el-input v-model="queryParams.city" :placeholder="t('hr.salary.insurance.cityPlaceholder')" clearable class="!w-240px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('hr.salary.selectPlaceholder')" clearable class="!w-240px">
          <el-option :label="t('hr.salary.insurance.statusEnabled')" :value="0" />
          <el-option :label="t('hr.salary.insurance.statusDisabled')" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:hr-salary:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" table-layout="auto">
      <el-table-column label="ID" align="center" prop="id" min-width="72" />
      <el-table-column :label="t('hr.salary.insurance.name')" align="center" prop="name" min-width="200" show-overflow-tooltip />
      <el-table-column :label="t('hr.salary.insurance.city')" align="center" prop="city" min-width="120" />
      <el-table-column :label="t('hr.salary.insurance.pensionRate')" align="center" min-width="160">
        <template #default="{ row }">{{ (row.pensionCompanyRate * 100).toFixed(2) }}% / {{ (row.pensionPersonalRate * 100).toFixed(2) }}%</template>
      </el-table-column>
      <el-table-column :label="t('hr.salary.insurance.medicalRate')" align="center" min-width="160">
        <template #default="{ row }">{{ (row.medicalCompanyRate * 100).toFixed(2) }}% / {{ (row.medicalPersonalRate * 100).toFixed(2) }}%</template>
      </el-table-column>
      <el-table-column :label="t('common.status')" align="center" prop="status" min-width="100">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">{{ t('hr.salary.insurance.statusEnabled') }}</el-tag>
          <el-tag v-else type="danger">{{ t('hr.salary.insurance.statusDisabled') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" min-width="170" />
      <el-table-column :label="t('common.operate')" align="center" min-width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:hr-salary:update']">{{ t('action.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:hr-salary:delete']">{{ t('action.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <InsuranceForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SocialInsuranceSchemeApi, SocialInsuranceSchemeVO } from '@/api/system/hr/salary'
import InsuranceForm from './InsuranceForm.vue'

defineOptions({ name: 'SystemHrSocialInsurance' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SocialInsuranceSchemeVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, name: undefined, city: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await SocialInsuranceSchemeApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.name = undefined; queryParams.city = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await SocialInsuranceSchemeApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
