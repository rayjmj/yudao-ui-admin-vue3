<template>
  <el-row :gutter="20">
    <el-col :span="4" class="min-w-[220px]">
      <div class="side-item-list">
        <div
          v-for="(item, index) in leftSides"
          :key="index"
          :class="leftMenu == item.menu ? 'side-item-select' : 'side-item-default'"
          class="side-item"
          role="button"
          tabindex="0"
          @click="sideClick(item)"
          @keydown.enter.prevent="sideClick(item)"
        >
          <Icon :icon="item.icon" :size="18" class="side-item__icon" />
          <span class="side-item__label">{{ item.name }}</span>
          <el-badge
            v-if="item.count > 0"
            :max="99"
            :value="item.count"
            class="side-item__badge"
          />
        </div>
      </div>
    </el-col>
    <el-col :span="20" :xs="24">
      <CustomerTodayContactList v-if="leftMenu === 'customerTodayContact'" />
      <ClueFollowList v-if="leftMenu === 'clueFollow'" />
      <ContractAuditList v-if="leftMenu === 'contractAudit'" />
      <ReceivableAuditList v-if="leftMenu === 'receivableAudit'" />
      <ContractRemindList v-if="leftMenu === 'contractRemind'" />
      <CustomerFollowList v-if="leftMenu === 'customerFollow'" />
      <CustomerPutPoolRemindList v-if="leftMenu === 'customerPutPoolRemind'" />
      <ReceivablePlanRemindList v-if="leftMenu === 'receivablePlanRemind'" />
    </el-col>
  </el-row>
</template>

<script lang="ts" setup>
import CustomerFollowList from './components/CustomerFollowList.vue'
import CustomerTodayContactList from './components/CustomerTodayContactList.vue'
import CustomerPutPoolRemindList from './components/CustomerPutPoolRemindList.vue'
import ClueFollowList from './components/ClueFollowList.vue'
import ContractAuditList from './components/ContractAuditList.vue'
import ContractRemindList from './components/ContractRemindList.vue'
import ReceivablePlanRemindList from './components/ReceivablePlanRemindList.vue'
import ReceivableAuditList from './components/ReceivableAuditList.vue'
import * as CustomerApi from '@/api/crm/customer'
import * as ClueApi from '@/api/crm/clue'
import * as ContractApi from '@/api/crm/contract'
import * as ReceivableApi from '@/api/crm/receivable'
import * as ReceivablePlanApi from '@/api/crm/receivable/plan'
import { Icon } from '@/components/Icon'

defineOptions({ name: 'CrmBacklog' })

const { t } = useI18n()

const leftMenu = ref('customerTodayContact')

const clueFollowCount = ref(0)
const customerFollowCount = ref(0)
const customerPutPoolRemindCount = ref(0)
const customerTodayContactCount = ref(0)
const contractAuditCount = ref(0)
const contractRemindCount = ref(0)
const receivableAuditCount = ref(0)
const receivablePlanRemindCount = ref(0)

const leftSides = computed(() => [
  {
    name: t('crm.backlog.customerTodayContact'),
    menu: 'customerTodayContact',
    icon: 'ep:phone',
    count: customerTodayContactCount
  },
  {
    name: t('crm.backlog.clueFollow'),
    menu: 'clueFollow',
    icon: 'ep:compass',
    count: clueFollowCount
  },
  {
    name: t('crm.backlog.customerFollow'),
    menu: 'customerFollow',
    icon: 'ep:user-filled',
    count: customerFollowCount
  },
  {
    name: t('crm.backlog.customerPutPoolRemind'),
    menu: 'customerPutPoolRemind',
    icon: 'ep:ship',
    count: customerPutPoolRemindCount
  },
  {
    name: t('crm.backlog.contractAudit'),
    menu: 'contractAudit',
    icon: 'ep:document-checked',
    count: contractAuditCount
  },
  {
    name: t('crm.backlog.receivableAudit'),
    menu: 'receivableAudit',
    icon: 'ep:wallet-filled',
    count: receivableAuditCount
  },
  {
    name: t('crm.backlog.receivablePlanRemind'),
    menu: 'receivablePlanRemind',
    icon: 'ep:calendar',
    count: receivablePlanRemindCount
  },
  {
    name: t('crm.backlog.contractRemind'),
    menu: 'contractRemind',
    icon: 'ep:alarm-clock',
    count: contractRemindCount
  }
])

/** 侧边点击 */
const sideClick = (item: any) => {
  leftMenu.value = item.menu
}

const getCount = () => {
  CustomerApi.getTodayContactCustomerCount().then(
    (count) => (customerTodayContactCount.value = count)
  )
  CustomerApi.getPutPoolRemindCustomerCount().then(
    (count) => (customerPutPoolRemindCount.value = count)
  )
  CustomerApi.getFollowCustomerCount().then((count) => (customerFollowCount.value = count))
  ClueApi.getFollowClueCount().then((count) => (clueFollowCount.value = count))
  ContractApi.getAuditContractCount().then((count) => (contractAuditCount.value = count))
  ContractApi.getRemindContractCount().then((count) => (contractRemindCount.value = count))
  ReceivableApi.getAuditReceivableCount().then((count) => (receivableAuditCount.value = count))
  ReceivablePlanApi.getReceivablePlanRemindCount().then(
    (count) => (receivablePlanRemindCount.value = count)
  )
}

/** 激活时 */
onActivated(async () => {
  getCount()
})

/** 初始化 */
onMounted(async () => {
  getCount()
})
</script>

<style lang="scss" scoped>
.side-item-list {
  z-index: 1;
  padding: 8px;
  font-size: 14px;
  background-color: var(--el-bg-color);
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  box-shadow: var(--el-box-shadow-light);

  .side-item {
    display: flex;
    gap: 10px;
    align-items: center;
    min-height: 48px;
    padding: 10px 14px;
    margin-bottom: 4px;
    line-height: 1.35;
    cursor: pointer;
    border-radius: 6px;
    transition:
      background-color 0.2s ease,
      color 0.2s ease,
      box-shadow 0.2s ease;

    &:last-child {
      margin-bottom: 0;
    }

    &:focus-visible {
      outline: 2px solid var(--el-color-primary);
      outline-offset: 2px;
    }
  }
}

.side-item__label {
  flex: 1;
  min-width: 0;
}

.side-item__badge {
  flex-shrink: 0;
}

.side-item-default {
  color: var(--el-text-color-primary);

  .side-item__icon {
    flex-shrink: 0;
    color: var(--el-text-color-secondary);
  }

  &:hover {
    background-color: var(--top-header-hover-color);
  }
}

.side-item-select {
  font-weight: 600;
  color: var(--left-menu-text-active-color);
  background-color: var(--left-menu-bg-active-color);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);

  .side-item__icon {
    flex-shrink: 0;
    color: var(--left-menu-text-active-color);
  }
}

.side-item__badge :deep(.el-badge__content) {
  border: none;
}
</style>
