<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" :inline="true" label-width="68px">
      <el-form-item :label="t('pageLabels.pf016adbb92')" prop="assetName">
        <el-input v-model="queryParams.assetName" :placeholder="t('pageLabels.p601816e170')" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item :label="t('pageLabels.p62e951a692')" prop="status">
        <el-select v-model="queryParams.status" :placeholder="t('pageLabels.p382f4b5559')" clearable class="!w-200px">
          <el-option :label="t('pageLabels.pae1de4ad1a')" :value="0" />
          <el-option :label="t('pageLabels.p54c4405a74')" :value="1" />
          <el-option :label="t('pageLabels.p11a1eb935d')" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />{{ t('pageLabels.pf04090805c') }}</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />{{ t('pageLabels.p3d81345303') }}</el-button>
        <el-button type="primary" plain @click="openForm('create')" v-hasPermi="['system:oa-asset:create']">
          <Icon icon="ep:plus" class="mr-5px" />{{ t('pageLabels.p2cd9e6ce81') }}
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true">
      <el-table-column label="ID" align="center" prop="id" width="60" />
      <el-table-column :label="t('pageLabels.p181c6cee0f')" align="center" prop="assetNo" width="120" />
      <el-table-column :label="t('pageLabels.pf016adbb92')" align="center" prop="assetName" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.pefb4f37ed2')" align="center" prop="originalValue" width="100" />
      <el-table-column :label="t('pageLabels.pf6d0ec5a8f')" align="center" prop="netValue" width="100" />
      <el-table-column :label="t('pageLabels.p011045d209')" align="center" prop="location" show-overflow-tooltip />
      <el-table-column :label="t('pageLabels.p62e951a692')" align="center" prop="status" width="80">
        <template #default="{ row }">
          <el-tag v-if="row.status === 0" type="success">在用</el-tag>
          <el-tag v-else-if="row.status === 1" type="warning">闲置</el-tag>
          <el-tag v-else type="danger">报废</el-tag>
        </template>
      </el-table-column>
      <el-table-column :label="t('pageLabels.p84e3802f60')" align="center" prop="createTime" :formatter="dateFormatter" width="180" />
      <el-table-column :label="t('pageLabels.pf3ea6d345e')" align="center" width="150" fixed="right">
        <template #default="scope">
          <el-button link type="primary" @click="openForm('update', scope.row.id)" v-hasPermi="['system:oa-asset:update']">{{ t('pageLabels.pa7f814c0a4') }}</el-button>
          <el-button link type="danger" @click="handleDelete(scope.row.id)" v-hasPermi="['system:oa-asset:delete']">{{ t('pageLabels.p3755f56f2f') }}</el-button>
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

const getList = async () => { loading.value = true; try { const data = await FixedAssetApi.getPage(queryParams); list.value = data.list; total.value = data.total } catch {} finally { loading.value = false } }
const handleQuery = () => { queryParams.pageNo = 1; getList() }
const resetQuery = () => { queryParams.assetName = undefined; queryParams.status = undefined; handleQuery() }
const formRef = ref()
const openForm = (type: string, id?: number) => { formRef.value.open(type, id) }
const handleDelete = async (id: number) => { try { await message.delConfirm(); await FixedAssetApi.delete(id); message.success(t('common.delSuccess')); await getList() } catch {} }
onMounted(() => getList())
</script>
