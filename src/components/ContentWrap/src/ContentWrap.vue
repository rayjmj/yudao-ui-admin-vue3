<script lang="ts" setup>
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'

defineOptions({ name: 'ContentWrap' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('content-wrap')

defineProps({
  title: propTypes.string.def(''),
  message: propTypes.string.def(''),
  bodyStyle: propTypes.object.def({ padding: '16px 20px' })
})
</script>

<template>
  <ElCard :body-style="bodyStyle" :class="[prefixCls, `${prefixCls}--premium`, 'mb-15px']" shadow="never">
    <template v-if="title" #header>
      <div class="flex items-center">
        <span class="text-16px font-700">{{ title }}</span>
        <ElTooltip v-if="message" effect="dark" placement="right">
          <template #content>
            <div class="max-w-200px">{{ message }}</div>
          </template>
          <Icon :size="14" class="ml-5px" icon="ep:question-filled" />
        </ElTooltip>
        <div class="flex flex-grow pl-20px">
          <slot name="header"></slot>
        </div>
      </div>
    </template>
    <slot></slot>
  </ElCard>
</template>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-content-wrap;

.#{$prefix-cls} {
  &--premium {
    overflow: hidden;
    border: 1px solid rgba(15, 23, 42, 0.12);
    border-radius: 12px;
    background-color: var(--el-bg-color);
    box-shadow:
      0 1px 0 rgba(15, 23, 42, 0.05),
      0 6px 20px rgba(15, 23, 42, 0.07);
    transition: border-color 0.15s ease;

    &:hover {
      border-color: rgba(15, 23, 42, 0.14);
    }

    :deep(.#{$elNamespace}-card__header) {
      padding: 14px 20px;
      font-weight: 600;
      border-bottom: 1px solid rgba(15, 23, 42, 0.1);
    }

    :deep(.#{$elNamespace}-card__body) {
      background-color: var(--el-bg-color);
    }

    /* 搜索栏 */
    :deep(.#{$elNamespace}-form--inline .#{$elNamespace}-form-item) {
      margin-right: 20px;
      margin-bottom: 16px;
    }

    :deep(.#{$elNamespace}-form-item__label) {
      font-weight: 600;
      font-size: 13px;
      color: var(--el-text-color-primary);
    }

    :deep(.#{$elNamespace}-input__wrapper) {
      border-radius: 8px;
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset;
    }

    :deep(.#{$elNamespace}-input__wrapper:hover) {
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.18) inset;
    }

    :deep(.#{$elNamespace}-input__wrapper.is-focus) {
      box-shadow: 0 0 0 1px var(--el-color-primary) inset;
    }

    :deep(.#{$elNamespace}-select .#{$elNamespace}-input__wrapper) {
      box-shadow: 0 0 0 1px rgba(15, 23, 42, 0.12) inset;
    }

    :deep(.#{$elNamespace}-button) {
      border-radius: 8px;
      font-weight: 600;
      font-size: 13px;
    }

    /* 表格：边界更清晰，避免发糊 */
    :deep(.#{$elNamespace}-table) {
      --#{$elNamespace}-table-border-color: rgba(15, 23, 42, 0.1);
      /* 勿用半透明 rgba 做表头底：横向滚动时 sticky/固定列会透出下层表头文字 */
      --#{$elNamespace}-table-header-bg-color: color-mix(in srgb, rgb(15, 23, 42) 5.5%, var(--el-bg-color));
      overflow: hidden;
      border-radius: 8px;
      border: 1px solid rgba(15, 23, 42, 0.1);
    }

    :deep(.#{$elNamespace}-table__inner-wrapper::before) {
      display: none;
    }

    :deep(.#{$elNamespace}-table th.#{$elNamespace}-table__cell) {
      font-size: 13px;
      font-weight: 600;
      color: var(--el-text-color-primary);
      background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
      border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
    }

    /* 固定列与主表同底色，避免横向滚动时列名/单元格「穿透」叠字 */
    :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-header-wrapper th.#{$elNamespace}-table__cell),
    :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-header-wrapper th.#{$elNamespace}-table__cell) {
      background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
      border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
    }

    :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper td.#{$elNamespace}-table__cell),
    :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper td.#{$elNamespace}-table__cell) {
      background-color: var(--el-bg-color) !important;
    }

    :deep(
      .#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper tr.#{$elNamespace}-table__row--striped td.#{$elNamespace}-table__cell
    ),
    :deep(
      .#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper tr.#{$elNamespace}-table__row--striped td.#{$elNamespace}-table__cell
    ) {
      background-color: var(--el-fill-color-lighter) !important;
    }

    :deep(
      .#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper tr.hover-row > td.#{$elNamespace}-table__cell
    ),
    :deep(
      .#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper tr.hover-row > td.#{$elNamespace}-table__cell
    ) {
      background: color-mix(in srgb, var(--el-color-primary) 8%, var(--el-fill-color-blank)) !important;
    }

    /* sticky 固定列（EP 2.x），与上面 legacy 固定表同步 */
    :deep(.#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left),
    :deep(.#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right) {
      background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
      border-bottom: 1px solid rgba(15, 23, 42, 0.1) !important;
      z-index: calc(var(--#{$elNamespace}-table-index, 0) + 2) !important;
    }

    :deep(
      .#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left > .cell
    ),
    :deep(
      .#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right > .cell
    ) {
      overflow: hidden !important;
      white-space: nowrap !important;
      text-overflow: ellipsis !important;
      word-break: normal !important;
      line-height: 1.3;
    }

    :deep(.#{$elNamespace}-table tbody td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left),
    :deep(.#{$elNamespace}-table tbody td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right) {
      background-color: var(--el-bg-color) !important;
    }

    :deep(
      .#{$elNamespace}-table.#{$elNamespace}-table--striped
        tbody
        tr.#{$elNamespace}-table__row--striped
        td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
    ),
    :deep(
      .#{$elNamespace}-table.#{$elNamespace}-table--striped
        tbody
        tr.#{$elNamespace}-table__row--striped
        td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
    ) {
      background-color: var(--el-fill-color-lighter) !important;
    }

    :deep(
      .#{$elNamespace}-table tbody tr.hover-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
    ),
    :deep(
      .#{$elNamespace}-table tbody tr.hover-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
    ) {
      background: color-mix(in srgb, var(--el-color-primary) 8%, var(--el-fill-color-blank)) !important;
    }

    :deep(
      .#{$elNamespace}-table tbody tr.current-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
    ),
    :deep(
      .#{$elNamespace}-table tbody tr.current-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
    ) {
      background-color: var(--el-table-current-row-bg-color) !important;
    }

    :deep(.#{$elNamespace}-table .#{$elNamespace}-table__cell) {
      padding: 13px 14px;
      font-size: 13px;
      color: var(--el-text-color-primary);
    }

    :deep(.#{$elNamespace}-table .#{$elNamespace}-table__row:hover > td.#{$elNamespace}-table__cell) {
      background: color-mix(in srgb, var(--el-color-primary) 8%, var(--el-fill-color-blank)) !important;
    }

    :deep(.#{$elNamespace}-table .#{$elNamespace}-button.is-link) {
      font-weight: 600;
      font-size: 13px;
    }

    :deep(.#{$elNamespace}-table__empty-text) {
      font-size: 14px;
      color: var(--el-text-color-secondary);
    }
  }
}

html.dark .#{$prefix-cls}--premium {
  border-color: rgba(255, 255, 255, 0.12);
  box-shadow:
    0 1px 0 rgba(0, 0, 0, 0.35),
    0 8px 24px rgba(0, 0, 0, 0.45);

  &:hover {
    border-color: rgba(255, 255, 255, 0.14);
  }

  :deep(.#{$elNamespace}-card__header) {
    border-bottom-color: rgba(255, 255, 255, 0.1);
  }

  :deep(.#{$elNamespace}-card__body) {
    background-color: var(--el-bg-color);
  }

  :deep(.#{$elNamespace}-input__wrapper) {
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.14) inset;
  }

  :deep(.#{$elNamespace}-input__wrapper:hover) {
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.2) inset;
  }

  :deep(.#{$elNamespace}-table) {
    --#{$elNamespace}-table-border-color: rgba(255, 255, 255, 0.1);
    --#{$elNamespace}-table-header-bg-color: color-mix(in srgb, rgb(255, 255, 255) 8%, var(--el-bg-color));
    border-color: rgba(255, 255, 255, 0.1);
  }

  :deep(.#{$elNamespace}-table th.#{$elNamespace}-table__cell) {
    background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
    border-bottom-color: rgba(255, 255, 255, 0.1) !important;
  }

  :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-header-wrapper th.#{$elNamespace}-table__cell),
  :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-header-wrapper th.#{$elNamespace}-table__cell) {
    background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
    border-bottom-color: rgba(255, 255, 255, 0.1) !important;
  }

  :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper td.#{$elNamespace}-table__cell),
  :deep(.#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper td.#{$elNamespace}-table__cell) {
    background-color: var(--el-bg-color) !important;
  }

  :deep(
    .#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper tr.#{$elNamespace}-table__row--striped td.#{$elNamespace}-table__cell
  ),
  :deep(
    .#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper tr.#{$elNamespace}-table__row--striped td.#{$elNamespace}-table__cell
  ) {
    background-color: var(--el-table-tr-striped-bg-color, var(--el-fill-color-darker)) !important;
  }

  :deep(
    .#{$elNamespace}-table .#{$elNamespace}-fixed .#{$elNamespace}-fixed-body-wrapper tr.hover-row > td.#{$elNamespace}-table__cell
  ),
  :deep(
    .#{$elNamespace}-table .#{$elNamespace}-fixed-right .#{$elNamespace}-fixed-body-wrapper tr.hover-row > td.#{$elNamespace}-table__cell
  ) {
    background: color-mix(in srgb, var(--el-color-primary) 14%, var(--el-bg-color)) !important;
  }

  :deep(.#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left),
  :deep(.#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right) {
    background-color: var(--#{$elNamespace}-table-header-bg-color) !important;
    border-bottom-color: rgba(255, 255, 255, 0.1) !important;
    z-index: calc(var(--#{$elNamespace}-table-index, 0) + 2) !important;
  }

  :deep(
    .#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left > .cell
  ),
  :deep(
    .#{$elNamespace}-table thead th.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right > .cell
  ) {
    overflow: hidden !important;
    white-space: nowrap !important;
    text-overflow: ellipsis !important;
    word-break: normal !important;
    line-height: 1.3;
  }

  :deep(.#{$elNamespace}-table tbody td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left),
  :deep(.#{$elNamespace}-table tbody td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right) {
    background-color: var(--el-bg-color) !important;
  }

  :deep(
    .#{$elNamespace}-table.#{$elNamespace}-table--striped
      tbody
      tr.#{$elNamespace}-table__row--striped
      td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
  ),
  :deep(
    .#{$elNamespace}-table.#{$elNamespace}-table--striped
      tbody
      tr.#{$elNamespace}-table__row--striped
      td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
  ) {
    background-color: var(--el-table-tr-striped-bg-color, var(--el-fill-color-darker)) !important;
  }

  :deep(
    .#{$elNamespace}-table tbody tr.hover-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
  ),
  :deep(
    .#{$elNamespace}-table tbody tr.hover-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
  ) {
    background: color-mix(in srgb, var(--el-color-primary) 14%, var(--el-bg-color)) !important;
  }

  :deep(
    .#{$elNamespace}-table tbody tr.current-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--left
  ),
  :deep(
    .#{$elNamespace}-table tbody tr.current-row > td.#{$elNamespace}-table__cell.#{$elNamespace}-table-fixed-column--right
  ) {
    background-color: var(--el-table-current-row-bg-color) !important;
  }

  :deep(.#{$elNamespace}-table .#{$elNamespace}-table__row:hover > td.#{$elNamespace}-table__cell) {
    background: color-mix(in srgb, var(--el-color-primary) 14%, var(--el-bg-color)) !important;
  }
}
</style>
