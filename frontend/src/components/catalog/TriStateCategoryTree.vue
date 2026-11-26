<!--
  @component TriStateCategoryTree
  @description Unified expandable taxonomy filter tree implementing true tri-state checkboxes
  (checked branch, indeterminate parent when partial children checked, minimal selected node IDs).
-->

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useLocaleStore } from '@/stores/localeStore'
import type { CategoryFacetNode } from '@/types/catalog'

defineOptions({
  name: 'TriStateCategoryTree',
})

const props = withDefaults(
  defineProps<{
    nodes: ReadonlyArray<CategoryFacetNode>
    selectedIds: string[]
    rootNodes?: ReadonlyArray<CategoryFacetNode>
    ancestorNodes?: ReadonlyArray<CategoryFacetNode>
    depth?: number
  }>(),
  {
    rootNodes: undefined,
    ancestorNodes: () => [],
    depth: 0,
  },
)

const emit = defineEmits<{
  (e: 'update:selectedIds', ids: string[]): void
}>()

const localeStore = useLocaleStore()
const expandedOverrides = ref<Set<string>>(new Set())
const collapsedOverrides = ref<Set<string>>(new Set())

const effectiveRootNodes = computed(() => props.rootNodes ?? props.nodes)

function countTreeNodes(items: ReadonlyArray<CategoryFacetNode>): number {
  let total = 0
  for (const item of items) {
    total += 1 + countTreeNodes(item.children)
  }
  return total
}

const isSmallTree = computed(() => countTreeNodes(effectiveRootNodes.value) <= 14)

const hasCheckedAncestor = computed(() =>
  props.ancestorNodes.some((anc) => props.selectedIds.includes(anc._id)),
)

function isExpanded(node: CategoryFacetNode): boolean {
  if (expandedOverrides.value.has(node._id)) return true
  if (collapsedOverrides.value.has(node._id)) return false
  if (isNodeIndeterminate(node) || isDirectlyChecked(node)) return true
  // Expand level-1 branches by default when the full tree is compact
  if (isSmallTree.value && props.depth === 0 && node.children.length > 0) {
    return true
  }
  return false
}

function toggleExpand(node: CategoryFacetNode) {
  const currentlyOpen = isExpanded(node)
  const nextExp = new Set(expandedOverrides.value)
  const nextCol = new Set(collapsedOverrides.value)
  if (currentlyOpen) {
    nextExp.delete(node._id)
    nextCol.add(node._id)
  } else {
    nextCol.delete(node._id)
    nextExp.add(node._id)
  }
  expandedOverrides.value = nextExp
  collapsedOverrides.value = nextCol
}

function getAllDescendantIds(node: CategoryFacetNode): string[] {
  const ids: string[] = []
  for (const child of node.children) {
    ids.push(child._id, ...getAllDescendantIds(child))
  }
  return ids
}

function isDirectlyChecked(node: CategoryFacetNode): boolean {
  return props.selectedIds.includes(node._id)
}

function isNodeChecked(node: CategoryFacetNode): boolean {
  if (isDirectlyChecked(node)) return true
  if (node.children.length > 0 && node.children.every((child) => isNodeChecked(child))) {
    return true
  }
  return false
}

function isVisuallyChecked(node: CategoryFacetNode): boolean {
  return hasCheckedAncestor.value || isNodeChecked(node)
}

function isNodeIndeterminate(node: CategoryFacetNode): boolean {
  if (hasCheckedAncestor.value || isDirectlyChecked(node)) return false
  if (node.children.length === 0) return false
  const anyChildActive = node.children.some((c) => isNodeChecked(c) || isNodeIndeterminate(c))
  const allChildrenActive = node.children.every((c) => isNodeChecked(c))
  return anyChildActive && !allChildrenActive
}

function canonicalizeSelection(
  treeNodes: ReadonlyArray<CategoryFacetNode>,
  rawSelected: Set<string>,
): string[] {
  // Recursively propagate bottom-up: if every child of a node is selected,
  // collapse children into parent ID alone.
  const normalizeNode = (node: CategoryFacetNode): boolean => {
    if (rawSelected.has(node._id)) {
      getAllDescendantIds(node).forEach((d) => rawSelected.delete(d))
      return true
    }
    if (node.children.length > 0) {
      const childResults = node.children.map((c) => normalizeNode(c))
      if (childResults.every(Boolean)) {
        node.children.forEach((c) => rawSelected.delete(c._id))
        rawSelected.add(node._id)
        return true
      }
    }
    return false
  }

  for (const root of treeNodes) {
    normalizeNode(root)
  }
  return Array.from(rawSelected)
}

function toggleNode(targetNode: CategoryFacetNode, event?: Event) {
  const next = new Set(props.selectedIds)
  const ancestorPath = props.ancestorNodes
  const coveredByAncestor = ancestorPath.some((anc) => next.has(anc._id))
  const currentlyChecked = coveredByAncestor || isNodeChecked(targetNode)
  const nextCheckedState = !currentlyChecked

  if (!currentlyChecked) {
    // Check branch cleanly (remove descendants as parent covers them)
    getAllDescendantIds(targetNode).forEach((d) => next.delete(d))
    next.add(targetNode._id)
  } else {
    // Uncheck branch cleanly: if covered via a checked ancestor, expand sibling branches!
    const checkedAncestorIdx = ancestorPath.findIndex((anc) => next.has(anc._id))
    if (checkedAncestorIdx > -1) {
      next.delete(ancestorPath[checkedAncestorIdx]._id)
      for (let i = checkedAncestorIdx; i < ancestorPath.length; i++) {
        const parentNode = ancestorPath[i]
        const nextOnPathId = i + 1 < ancestorPath.length ? ancestorPath[i + 1]._id : targetNode._id
        for (const sibling of parentNode.children) {
          if (sibling._id !== nextOnPathId) {
            next.add(sibling._id)
          }
        }
      }
    }
    next.delete(targetNode._id)
    getAllDescendantIds(targetNode).forEach((d) => next.delete(d))
  }

  if (event?.target instanceof HTMLInputElement) {
    event.target.checked = nextCheckedState
  }

  emit('update:selectedIds', canonicalizeSelection(effectiveRootNodes.value, next))
}

function onChildUpdate(parentNode: CategoryFacetNode, nextSelectedFromChild: string[]) {
  emit('update:selectedIds', nextSelectedFromChild)
  if (!isExpanded(parentNode)) {
    const exp = new Set(expandedOverrides.value)
    const col = new Set(collapsedOverrides.value)
    col.delete(parentNode._id)
    exp.add(parentNode._id)
    expandedOverrides.value = exp
    collapsedOverrides.value = col
  }
}
</script>

<template>
  <ul
    :class="depth === 0 ? 'kz-tree-list' : 'kz-tree-children'"
    :role="depth === 0 ? 'tree' : 'group'"
  >
    <li v-for="node in nodes" :key="node._id" class="kz-tree-item" role="treeitem">
      <div class="kz-tree-row">
        <button
          v-if="node.children.length > 0"
          type="button"
          class="kz-tree-expand-btn"
          :aria-expanded="isExpanded(node)"
          :aria-label="isExpanded(node) ? 'Collapse category' : 'Expand category'"
          @click="toggleExpand(node)"
        >
          <svg
            class="kz-chevron-svg"
            :class="{ 'is-open': isExpanded(node) }"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
        <span v-else class="kz-tree-leaf-spacer"></span>

        <label class="kz-tree-check-label">
          <input
            type="checkbox"
            class="kz-tree-checkbox"
            :checked="isVisuallyChecked(node)"
            :indeterminate.prop="isNodeIndeterminate(node)"
            @change="toggleNode(node, $event)"
          />
          <span class="kz-tree-name">{{ localeStore.localize(node.name, '') }}</span>
          <span class="kz-tree-count">({{ node.count }})</span>
        </label>
      </div>

      <TriStateCategoryTree
        v-if="node.children.length > 0 && isExpanded(node)"
        :nodes="node.children"
        :selected-ids="selectedIds"
        :root-nodes="effectiveRootNodes"
        :ancestor-nodes="[...ancestorNodes, node]"
        :depth="depth + 1"
        @update:selected-ids="onChildUpdate(node, $event)"
      />
    </li>
  </ul>
</template>

<style scoped>
.kz-tree-list,
.kz-tree-children {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.kz-tree-children {
  margin-top: 0.35rem;
  padding-inline-start: 1.25rem;
  border-inline-start: 1px solid var(--kz-border, #e5e0dc);
}

.kz-tree-row {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.kz-tree-expand-btn {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  border: none;
  border-radius: 0px;
  background: transparent;
  color: var(--kz-text-secondary, #5c554e);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0;
  transition: color 0.15s ease;
}

.kz-tree-expand-btn:hover {
  color: var(--kz-obsidian, #121110);
}

.kz-chevron-svg {
  transition: transform 0.16s ease;
}

.kz-chevron-svg.is-open {
  transform: rotate(90deg);
}

[dir='rtl'] .kz-chevron-svg {
  transform: rotate(180deg);
}

[dir='rtl'] .kz-chevron-svg.is-open {
  transform: rotate(90deg);
}

.kz-tree-leaf-spacer {
  width: 20px;
  flex-shrink: 0;
}

.kz-tree-check-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  flex: 1;
  cursor: pointer;
  font-size: 0.8125rem;
  color: var(--kz-text-primary, #121110);
  padding: 0.2rem 0;
}

.kz-tree-checkbox {
  width: 15px;
  height: 15px;
  accent-color: var(--kz-obsidian, #121110);
  border-radius: 0px;
  cursor: pointer;
  flex-shrink: 0;
}

.kz-tree-name {
  flex: 1;
  line-height: 1.3;
}

.kz-tree-count {
  font-size: 0.72rem;
  color: var(--kz-text-muted, #8c827a);
  font-family: monospace;
}
</style>
