<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('pageLabels.p2291e3c48d')" prop="sealType">
        <el-select v-model="queryParams.sealType" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.pd0ae6881ae')" :value="1" />
          <el-option :label="t('pageLabels.p53a19764c9')" :value="2" />
          <el-option :label="t('pageLabels.p7c3367a70f')" :value="3" />
          <el-option :label="t('pageLabels.pdabed2431c')" :value="4" />
        </el-select>
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.p57fce0c46d')" :value="0" />
          <el-option :label="t('pageLabels.p4b3c9650f8')" :value="1" />
          <el-option :label="t('pageLabels.pe944e4d672')" :value="2" />
          <el-option :label="t('pageLabels.pc89dde7e2d')" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-seal:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('pageLabels.p2291e3c48d')" align="center" prop="sealType" width="100">
        <template #default="{ row }">
          {{ ['','公章','合同章','财务章','法人章'][row.sealType] || '' }}
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p572c5cd955')" align="center" prop="documentName" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p4b9f375e50')" align="center" prop="copies" width="80" />
      <el-table-column :label="t('pageLabels.p8129b038bf')" align="center" prop="usePurpose" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="info">待审批</el-tag>
          <el-tag v-else-if="row.status === 1" type="success">已通过</el-tag>
          <el-tag v-else-if="row.status === 2" type="danger">已驳回</el-tag>
          <el-tag v-else-if="row.status === 3">已用印</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p84e3802f60')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="warning" @click="handleSubmit(scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 2"
            v-hasPermi="['system:oa-seal:update']">{{ t('pageLabels.p25d9be0724') }}</el-button>
          <el-button link type="primary" @click="openForm('update', scope.row.id)"
            v-if="scope.row.status === 0 || scope.row.status === 2"
            v-hasPermi="['system:oa-seal:update']">{{ t('pageLabels.pa7f814c0a4') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)"
            v-if="scope.row.status === 0"
            v-hasPermi="['system:oa-seal:delete']">{{ t('pageLabels.p3755f56f2f') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <SealForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { SealApi, SealVO } from '@/api/system/oa/seal'
import SealForm from './SealForm.vue'

defineOptions({ name: 'SystemOaSeal' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<SealVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, sealType: undefined, status: undefined })

const getList = async () => { loading.value = true; try { const data = await SealApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.sealType = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await SealApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
const handleSubmit = async (id: number) => { try { await message.confirm('确认提交审批？'); await SealApi.submit(id); message.success('提交成功'); await getList() } catch {} }
onMounted(() => getList())
</script>
