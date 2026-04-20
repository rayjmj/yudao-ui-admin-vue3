<template>
  <button
    class="u-button"
    v-bind="$attrs"
    :type="nativeType"
    :disabled="disabled || loading"
    :class="{
      [`u-button-${type}`]: true,
      [`u-button-${type}-disabled`]: disabled,
      [`u-button-size-${size}`]: true,
      [`u-button-size-${size}-round`]: round,
      [`u-button-size-${size}-circle`]: circle,
      [`u-button-loading-layer`]: loading
    }"
    @click="handleClick"
  >
    <i
      class="iconfont icon-loading"
      :class="{ [`u-button-loading`]: true }"
      v-if="loading"
    />
    <i :class="['iconfont', `${icon}`]" v-if="!loading && icon"></i>
    <slot></slot>
  </button>
</template>

<script>
// 工具函数，用于判断传入的值是否符合条件
import { oneOf } from "../utils";

export default {
  name: "UButton",
  inheritAttrs: false,
  data() {
    return {};
  },
  props: {
    nativeType: {
      type: String,
      default: 'button',
      validator(value) {
        return oneOf(value, ['button', 'submit', 'reset']);
      }
    },
    type: {
      validator(value) {
        return oneOf(value, [
          "primary",
          "info",
          "success",
          "warning",
          "text",
          "error"
        ]);
      },
      type: String,
      default: "primary"
    },
    disabled: {
      type: Boolean,
      default: false
    },
    size: {
      validator(value) {
        return oneOf(value, ["large", "medium", "small", "mini"]);
      },
      type: String,
      default: "medium"
    },
    // 图标
    icon: {
      type: String
    },
    // 圆角按钮
    round: {
      type: Boolean,
      default: false
    },
    // 圆形按钮
    circle: {
      type: Boolean,
      default: false
    },
    loading: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleClick(event) {
      this.$emit("click", event);
    }
  }
};
</script>
<style scoped>
.u-button {
  position: relative;
  height: 36px;
  padding: 0 10px;
  font-size: 14px;
  color: #fff;
  cursor: pointer;
  border: 1px solid transparent;
  border-radius: 4px;
  outline: 0
}

.u-button-primary {
  background-color: #00554a;
  border-color: #00554a
}

.u-button-primary:focus,
.u-button-primary:hover {
  background-color: rgb(0 85 74 / 70%);
  border-color: rgb(0 85 74 / 70%)
}

.u-button-primary:active {
  background-color: rgb(0 85 74 / 90%);
  border-color: rgb(0 85 74 / 90%)
}

.u-button-primary-disabled {
  cursor: not-allowed;
  background-color: rgb(0 85 74 / 50%);
  border-color: rgb(0 85 74 / 50%)
}

.u-button-primary-disabled:active,
.u-button-primary-disabled:focus,
.u-button-primary-disabled:hover {
  background-color: rgb(0 85 74 / 50%);
  border-color: rgb(0 85 74 / 50%)
}

.u-button-info {
  color: #5e6d82;
  background-color: #fff;
  border-color: #ddd
}

.u-button-info:focus,
.u-button-info:hover {
  color: rgb(0 85 74 / 50%);
  border-color: rgb(0 85 74 / 50%)
}

.u-button-info:active {
  color: #00554a
}

.u-button-info-disabled {
  color: rgb(94 109 130 / 50%);
  cursor: not-allowed
}

.u-button-info-disabled:active,
.u-button-info-disabled:focus,
.u-button-info-disabled:hover {
  color: rgb(94 109 130 / 50%)
}

.u-button-success {
  background-color: #67c23a;
  border-color: #67c23a
}

.u-button-success:focus,
.u-button-success:hover {
  background-color: rgb(103 194 58 / 70%)
}

.u-button-success:active {
  background-color: rgb(103 194 58 / 90%)
}

.u-button-success-disabled {
  cursor: not-allowed;
  background-color: rgb(103 194 58 / 50%);
  border-color: rgb(103 194 58 / 50%)
}

.u-button-success-disabled:active,
.u-button-success-disabled:focus,
.u-button-success-disabled:hover {
  background-color: rgb(103 194 58 / 50%);
  border-color: rgb(103 194 58 / 50%)
}

.u-button-warning {
  background-color: #e6a23c;
  border-color: #e6a23c
}

.u-button-warning:focus,
.u-button-warning:hover {
  background-color: rgb(230 162 60 / 70%)
}

.u-button-warning:active {
  background-color: rgb(230 162 60 / 90%)
}

.u-button-warning-disabled {
  cursor: not-allowed;
  background-color: rgb(230 162 60 / 50%);
  border-color: rgb(230 162 60 / 50%)
}

.u-button-warning-disabled:active,
.u-button-warning-disabled:focus,
.u-button-warning-disabled:hover {
  background-color: rgb(230 162 60 / 50%);
  border-color: rgb(230 162 60 / 50%)
}

.u-button-text {
  color: #00554a;
  background-color: #fff;
  border-color: #fff
}

.u-button-text:focus,
.u-button-text:hover {
  color: rgb(0 85 74 / 70%)
}

.u-button-text:active {
  color: rgb(0 85 74 / 90%)
}

.u-button-text-disabled {
  color: rgb(0 85 74 / 50%);
  cursor: not-allowed
}

.u-button-text-disabled:active,
.u-button-text-disabled:focus,
.u-button-text-disabled:hover {
  color: rgb(0 85 74 / 50%)
}

.u-button-error {
  background-color: #f56c6c;
  border-color: #f56c6c
}

.u-button-error:focus,
.u-button-error:hover {
  background-color: rgb(245 108 108 / 70%)
}

.u-button-error:active {
  background-color: rgb(245 108 108 / 90%)
}

.u-button-error-disabled {
  cursor: not-allowed;
  background-color: rgb(245 108 108 / 50%);
  border-color: rgb(245 108 108 / 50%)
}

.u-button-error-disabled:active,
.u-button-error-disabled:focus,
.u-button-error-disabled:hover {
  background-color: rgb(245 108 108 / 50%);
  border-color: rgb(245 108 108 / 50%)
}

.u-button-size-large {
  height: 40px;
  line-height: 40px
}

.u-button-size-large-round {
  border-radius: 20px
}

.u-button-size-large-circle {
  min-width: 40px;
  border-radius: 50%
}

.u-button-size-medium {
  height: 36px;
  line-height: 36px
}

.u-button-size-medium-round {
  border-radius: 18px
}

.u-button-size-medium-circle {
  min-width: 36px;
  border-radius: 50%
}

.u-button-size-small {
  height: 32px;
  font-size: 13px;
  line-height: 32px
}

.u-button-size-small-round {
  border-radius: 16px
}

.u-button-size-small-circle {
  min-width: 32px;
  padding: 0 5px;
  border-radius: 50%
}

.u-button-size-mini {
  height: 28px;
  font-size: 13px;
  line-height: 28px
}

.u-button-size-mini-round {
  border-radius: 14px
}

.u-button-size-mini-circle {
  min-width: 28px;
  padding: 0 5px;
  border-radius: 50%
}

.u-button-loading {
  display: inline-block;
  animation: loading 2s linear infinite
}
</style>
