<!--
  @component AdminSelect
  @description Custom 90-degree styled dropdown selector for Admin Console forms and filter toolbars.
  Replaces native browser select menus with an accessible teleported listbox matching Karizma's UI.
-->

<script setup lang="ts">
import { ref, computed, watch, nextTick, onMounted, onBeforeUnmount } from 'vue'
import type { CSSProperties } from 'vue'
import { useLocaleStore } from '@/stores/localeStore'

type AdminSelectValue = string | number | boolean | null | undefined

interface AdminSelectOption {
  value: AdminSelectValue
  label: string
  disabled?: boolean
}

const props = withDefaults(
  defineProps<{
    modelValue?: AdminSelectValue
    options: ReadonlyArray<AdminSelectOption>
    placeholder?: string
    disabled?: boolean
    size?: 'md' | 'toolbar' | 'sm'
    minMenuWidth?: number
    ariaLabel?: string
  }>(),
  {
    modelValue: undefined,
    placeholder: '',
    disabled: false,
    size: 'md',
    minMenuWidth: 0,
    ariaLabel: '',
  },
)

const emit = defineEmits<{
  (e: 'update:modelValue', value: AdminSelectValue): void
  (e: 'change', value: AdminSelectValue): void
}>()

const localeStore = useLocaleStore()
const isRtl = computed(() => localeStore.isRtl)

const triggerRef = ref<HTMLButtonElement | null>(null)
const menuRef = ref<HTMLDivElement | null>(null)
const isOpen = ref(false)
const highlightedIndex = ref(-1)
const menuStyle = ref<CSSProperties>({})

const selectedOption = computed(() => props.options.find((opt) => opt.value === props.modelValue))

const displayText = computed(() => {
  if (selectedOption.value) return selectedOption.value.label
  if (props.placeholder) return props.placeholder
  return props.options[0]?.label || ''
})

function updatePosition() {
  if (!triggerRef.value || !isOpen.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const vw = window.innerWidth
  const vh = window.innerHeight
  const menuMinW = Math.max(rect.width, props.minMenuWidth || 0)
  const estHeight = Math.min(props.options.length * 36 + 8, 260)
  const spaceBelow = vh - rect.bottom - 8
  const spaceAbove = rect.top - 8
  const openAbove = spaceBelow < estHeight && spaceAbove > spaceBelow

  let left = isRtl.value ? rect.right - menuMinW : rect.left
  if (left + menuMinW > vw - 8) {
    left = Math.max(8, vw - 8 - menuMinW)
  }
  if (left < 8) left = 8

  const maxH = Math.min(260, Math.max(120, openAbove ? spaceAbove : spaceBelow))

  menuStyle.value = {
    position: 'fixed',
    left: `${left}px`,
    minWidth: `${menuMinW}px`,
    maxWidth: `${vw - 16}px`,
    maxHeight: `${maxH}px`,
    zIndex: 9999,
    ...(openAbove ? { bottom: `${vh - rect.top + 4}px` } : { top: `${rect.bottom + 4}px` }),
  }
}

async function openMenu() {
  if (props.disabled) return
  isOpen.value = true
  const currentIdx = props.options.findIndex(
    (opt) => opt.value === props.modelValue && !opt.disabled,
  )
  highlightedIndex.value =
    currentIdx >= 0 ? currentIdx : props.options.findIndex((opt) => !opt.disabled)
  await nextTick()
  updatePosition()
}

function closeMenu() {
  isOpen.value = false
  highlightedIndex.value = -1
}

function toggleMenu() {
  if (isOpen.value) closeMenu()
  else openMenu()
}

function selectOption(opt: AdminSelectOption) {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  closeMenu()
  triggerRef.value?.focus()
}

function handleDocumentMouseDown(event: MouseEvent) {
  if (!isOpen.value) return
  const target = event.target as Node | null
  if (!target) return
  if (triggerRef.value?.contains(target) || menuRef.value?.contains(target)) return
  closeMenu()
}

function moveHighlight(step: 1 | -1) {
  if (props.options.length === 0) return
  let idx = highlightedIndex.value
  for (let i = 0; i < props.options.length; i++) {
    idx = (idx + step + props.options.length) % props.options.length
    if (!props.options[idx]?.disabled) {
      highlightedIndex.value = idx
      return
    }
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (props.disabled) return
  if (event.key === 'Escape' && isOpen.value) {
    event.preventDefault()
    closeMenu()
    triggerRef.value?.focus()
    return
  }
  if (event.key === 'ArrowDown') {
    event.preventDefault()
    if (!isOpen.value) {
      openMenu()
    } else {
      moveHighlight(1)
    }
    return
  }
  if (event.key === 'ArrowUp') {
    event.preventDefault()
    if (!isOpen.value) {
      openMenu()
    } else {
      moveHighlight(-1)
    }
    return
  }
  if ((event.key === 'Enter' || event.key === ' ') && isOpen.value) {
    event.preventDefault()
    const opt = props.options[highlightedIndex.value]
    if (opt && !opt.disabled) {
      selectOption(opt)
    }
  }
}

watch(isOpen, (open) => {
  if (open) {
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
  } else {
    window.removeEventListener('resize', updatePosition)
    window.removeEventListener('scroll', updatePosition, true)
  }
})

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentMouseDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown)
  window.removeEventListener('resize', updatePosition)
  window.removeEventListener('scroll', updatePosition, true)
})
</script>

<template>
  <div
    class="admin-select"
    :class="[`admin-select--${size}`, { 'is-open': isOpen, 'is-disabled': disabled }]"
  >
    <button
      ref="triggerRef"
      type="button"
      class="admin-select-trigger"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-label="ariaLabel || displayText"
      :disabled="disabled"
      @click="toggleMenu"
      @keydown="handleKeydown"
    >
      <span
        class="admin-select-value"
        :class="{ 'is-placeholder': !selectedOption && placeholder }"
      >
        {{ displayText }}
      </span>
      <svg
        class="admin-select-chevron"
        viewBox="0 0 24 24"
        width="14"
        height="14"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="square"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </button>

    <Teleport to="body">
      <div
        v-if="isOpen"
        ref="menuRef"
        class="admin-select-menu"
        :class="`admin-select-menu--${size}`"
        :dir="isRtl ? 'rtl' : 'ltr'"
        :style="menuStyle"
        role="listbox"
      >
        <button
          v-for="(opt, idx) in options"
          :key="`${String(opt.value)}-${idx}`"
          type="button"
          class="admin-select-option"
          role="option"
          :aria-selected="opt.value === modelValue"
          :disabled="opt.disabled"
          :class="{
            'is-selected': opt.value === modelValue,
            'is-highlighted': idx === highlightedIndex,
            'is-disabled': opt.disabled,
          }"
          @mouseenter="!opt.disabled && (highlightedIndex = idx)"
          @click="selectOption(opt)"
        >
          <span class="admin-select-option-label">{{ opt.label }}</span>
          <svg
            v-if="opt.value === modelValue"
            class="admin-select-check"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2.2"
            stroke-linecap="square"
            aria-hidden="true"
          >
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </button>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.admin-select {
  position: relative;
  width: 100%;
}

.admin-select-trigger {
  width: 100%;
  height: 40px;
  padding: 0 12px;
  background-color: #ffffff;
  border: 1px solid #d6d0cc;
  color: #1c1917;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  border-radius: 0px !important;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
  text-align: start;
}

.admin-select--toolbar .admin-select-trigger {
  height: 36px;
  padding: 0 12px;
  font-size: 13px;
}

.admin-select--sm .admin-select-trigger {
  height: 32px;
  padding: 0 8px;
  font-size: 12px;
}

.admin-select-trigger:hover:not(:disabled) {
  border-color: #8c847f;
  background-color: #fcfbfa;
}

.admin-select.is-open .admin-select-trigger,
.admin-select-trigger:focus-visible {
  outline: none;
  border-color: var(--color-accent, #c5a880);
  box-shadow: inset 0 0 0 1px var(--color-accent, #c5a880);
}

.admin-select-trigger:disabled {
  background-color: #f6f3f2;
  color: #9e9893;
  cursor: not-allowed;
}

.admin-select-value {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-select-value.is-placeholder {
  color: #8c847f;
}

.admin-select-chevron {
  flex-shrink: 0;
  color: #6b635e;
  transition: transform 0.15s ease;
}

.admin-select.is-open .admin-select-chevron {
  transform: rotate(180deg);
  color: #111111;
}
</style>

<style>
.admin-select-menu {
  background-color: #ffffff;
  border: 1px solid #d6d0cc;
  box-shadow: 0 10px 28px rgba(17, 17, 17, 0.12);
  overflow-y: auto;
  padding: 4px 0;
  border-radius: 0px !important;
  box-sizing: border-box;
}

.admin-select-option {
  width: 100%;
  padding: 9px 12px;
  background-color: #ffffff;
  border: none;
  border-inline-start: 2px solid transparent;
  color: #1c1917;
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.35;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  cursor: pointer;
  text-align: start;
  border-radius: 0px !important;
  transition: background-color 0.12s ease;
}

.admin-select-menu--sm .admin-select-option {
  padding: 7px 10px;
  font-size: 12px;
}

.admin-select-option.is-highlighted:not(.is-disabled),
.admin-select-option:hover:not(.is-disabled) {
  background-color: #f6f3f2;
  color: #111111;
}

.admin-select-option.is-selected {
  background-color: #faf7f2;
  border-inline-start-color: #c5a880;
  color: #111111;
  font-weight: 700;
}

.admin-select-option.is-disabled {
  background-color: #faf8f7;
  color: #8c847f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: default;
  padding-top: 8px;
  padding-bottom: 6px;
}

.admin-select-option-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-select-check {
  flex-shrink: 0;
  color: #c5a880;
}
</style>
