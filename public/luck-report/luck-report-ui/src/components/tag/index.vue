<template>
  <transition :name="disableTransitions ? '' : 'fade'">
    <div
        class="u-tag"
        :class="{
        [`u-tag-${effect}-${type}`]: true,
        [`u-tag-size-${size}`]: true
      }"
        v-if="visible"
    >
      <slot></slot>
      <i
          class="iconfont icon-close u-tag-close"
          @click="handleClose"
          v-if="closeable"
      />
    </div>
  </transition>
</template>

<script>
// 工具函数，用于判断传入的值是否符合条件
import { oneOf } from "../utils";

export default {
  name: "UTag",
  data() {
    return {
      visible: true
    };
  },
  props: {
    size: {
      validator(value) {
        return oneOf(value, ["large", "medium", "small", "mini"]);
      },
      type: String,
      default: "large"
    },
    type: {
      validator(value) {
        return oneOf(value, ["primary", "success", "warning", "text", "error"]);
      },
      type: String,
      default: "primary"
    },
    effect: {
      validator(value) {
        return oneOf(value, ["light", "dark", "plain"]);
      },
      type: String,
      default: "light"
    },
    closeable: {
      type: Boolean,
      default: false
    },
    disableTransitions: {
      type: Boolean,
      default: false
    }
  },
  methods: {
    handleClose() {
      this.visible = false;
      this.$emit("close");
    }
  }
};
</script>
<style scoped>

.u-tag {
  display: inline-block;
  height: 18px;
  padding: 6px 5px;
  font-size: 12px;
  line-height: 18px;
  color: #00554a;
  background-color: #d5fffa;
  border: 1px solid #55ffe9;
  border-radius: 4px
}

.u-tag-close {
  margin-left: 4px;
  cursor: pointer
}

.u-tag-size-medium {
  padding: 4px 5px
}

.u-tag-size-small {
  padding: 2px 5px
}

.u-tag-size-mini {
  padding: 0 5px
}

.u-tag-light-success {
  color: #67c23a;
  background-color: #eef8e9;
  border: 1px solid #a3db87
}

.u-tag-light-warning {
  color: #e6a23c;
  background-color: #faedda;
  border: 1px solid #f2cd96
}

.u-tag-light-text {
  color: #909399;
  background-color: #edeeee;
  border: 1px solid #c5c7ca
}

.u-tag-light-error {
  color: #f56c6c;
  background-color: #fde3e3;
  border: 1px solid #fbcccc
}

.u-tag-dark-primary {
  color: #fff;
  background-color: #00554a;
  border-color: #00554a
}

.u-tag-dark-success {
  color: #fff;
  background-color: #67c23a;
  border-color: #67c23a
}

.u-tag-dark-warning {
  color: #fff;
  background-color: #e6a23c;
  border-color: #e6a23c
}

.u-tag-dark-text {
  color: #fff;
  background-color: #909399;
  border-color: #909399
}

.u-tag-dark-error {
  color: #fff;
  background-color: #f56c6c;
  border-color: #f56c6c
}

.u-tag-plain-primary {
  color: #00554a;
  background-color: #fff;
  border-color: #00554a
}

.u-tag-plain-success {
  color: #67c23a;
  background-color: #fff;
  border-color: #67c23a
}

.u-tag-plain-warning {
  color: #e6a23c;
  background-color: #fff;
  border-color: #e6a23c
}

.u-tag-plain-text {
  color: #909399;
  background-color: #fff;
  border-color: #909399
}

.u-tag-plain-error {
  color: #f56c6c;
  background-color: #fff;
  border-color: #f56c6c
}
</style>
