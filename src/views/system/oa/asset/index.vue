<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('systemOa.asset.assetName')" prop="assetName">
        <el-input v-model="queryParams.assetName" :placeholder="t('systemOa.asset.placeholderName')" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('systemOa.common.status')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('systemOa.common.pleaseSelect')" clearable class="!w-200px">
          <el-option v-for="opt in assetStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('systemOa.common.search') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('systemOa.common.reset') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-asset:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('systemOa.common.add') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" class="w-full">
      <el-table-column label="ID" align="center" prop="id" min-width="80" />
      <el-table-column :label="t('systemOa.asset.assetNo')" align="center" prop="assetNo" min-width="110" />
      <el-table-column :label="t('systemOa.asset.assetName')" align="center" prop="assetName" min-width="140" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.asset.originalValue')" align="center" prop="originalValue" min-width="150" />
      <el-table-column :label="t('systemOa.asset.netValue')" align="center" prop="netValue" min-width="120" />
      <el-table-column :label="t('systemOa.asset.location')" align="center" prop="location" show-overflow-tooltip />
      <el-table-column :label="t('systemOa.common.status')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">{{ t('systemOa.common.inUse') }}</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">{{ t('systemOa.common.idle') }}</el-tag>
          <el-tag v-else type="danger">{{ t('systemOa.common.scrapped') }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('systemOa.common.createTime')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('systemOa.common.action')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-asset:update']">{{ t('systemOa.common.edit') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-asset:delete']">{{ t('systemOa.common.delete') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <Pagination :total="total" v-model:page="queryParams.pageNo" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </ContentWrap>
  <AssetForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { FixedAssetApi, FixedAssetVO } from '@/api/system/oa/asset'
import AssetForm from './AssetForm.vue'

defineOptions({ name: 'SystemOaFixedAsset' })
const message = useMessage()
const { t } = useI18n()
const loading = ref(true)
const total = ref(0)
const list = ref<FixedAssetVO[]>([])
const queryParams = reactive({ pageNo: 1, pageSize: 10, assetName: undefined, status: undefined })

const assetStatusOptions = computed(() => [
  { value: 0, label: t('systemOa.common.inUse') },
  { value: 1, label: t('systemOa.common.idle') },
  { value: 2, label: t('systemOa.common.scrapped') }
])

const getList = async () => { loading.value = true; try { const data = await FixedAssetApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.assetName = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await FixedAssetApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
