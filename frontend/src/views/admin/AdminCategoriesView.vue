<!--
  @view AdminCategoriesView
  @description Taxonomy and manufacturer brands management portal matching Stitch 6f76b25f.
  Controls the 2-tier catalog tree (Category -> Subcategory), mega-menu sort order,
  bilingual localization, and certified brand partner associations.
-->

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import { useHead } from '@unhead/vue'
import AdminLayout from '@/components/admin/AdminLayout.vue'
import AdminSelect from '@/components/admin/AdminSelect.vue'
import { useAuthStore } from '@/stores/authStore'
import { useLocaleStore } from '@/stores/localeStore'
import { useConfirmStore } from '@/stores/confirmStore'
import { useToastStore } from '@/stores/toastStore'
import type {
  AttributeDefinition,
  AttributeFilterWidget,
  AttributeOption,
  AttributeValueType,
  Brand,
  Category,
  CategorySpecTemplateItem,
} from '@/types/catalog'

const route = useRoute()
const authStore = useAuthStore()
const localeStore = useLocaleStore()
const confirmStore = useConfirmStore()
const toastStore = useToastStore()
const isAr = computed(() => localeStore.currentLocale === 'ar')

const API_BASE = import.meta.env.VITE_BACKEND_LOCAL_HOST || ''

useHead({
  title: computed(() =>
    localeStore.currentLocale === 'ar'
      ? 'إدارة التصنيفات والمواصفات والبراندات | لوحة إدارة كاريزما'
      : 'Categories, Specs & Brands | Karizma ME Admin',
  ),
})

// Active tab
const activeTab = ref<'categories' | 'brands' | 'attributes'>('categories')

// Data state
const categoriesTree = ref<Category[]>([])
const flatCategories = ref<Category[]>([])
const brands = ref<Brand[]>([])
const attributes = ref<AttributeDefinition[]>([])
const isLoading = ref<boolean>(false)
const categorySearch = ref<string>('')
const selectedDeptFilter = ref<string>('all')

// Category Drawer State
const isCatDrawerOpen = ref<boolean>(false)
const isEditingCat = ref<boolean>(false)
const editingCatId = ref<string | null>(null)
const isSavingCat = ref<boolean>(false)

const catForm = ref({
  name: { en: '', ar: '' },
  description: { en: '', ar: '' },
  slug: '',
  tier: 'category' as 'category' | 'subcategory',
  parentCategory: null as string | null,
  specTemplate: [] as CategorySpecTemplateItem[],
  excludedAttributes: [] as string[],
  displayOrder: 1,
  isFeatured: false,
  image: '',
})

function setCatTier(val: string | number | boolean | null | undefined) {
  if (val === 'category' || val === 'subcategory') {
    catForm.value.tier = val
    if (val === 'category') {
      catForm.value.parentCategory = null
    }
  }
}

function setCatParent(val: string | number | boolean | null | undefined) {
  const nextParent = typeof val === 'string' && val ? val : null
  catForm.value.parentCategory = nextParent
  if (nextParent) {
    catForm.value.tier = 'subcategory'
  }
}

function getAllowedWidgetsForType(
  t: AttributeValueType,
): Array<{ value: AttributeFilterWidget; label: string }> {
  const ar = isAr.value
  if (t === 'boolean') {
    return [
      { value: 'toggle', label: ar ? 'مفتاح تبديل (نعم / لا)' : 'Yes / No Toggle' },
      { value: 'checkbox', label: ar ? 'مربعات اختيار' : 'Checkboxes' },
    ]
  }
  if (t === 'number') {
    return [
      { value: 'range', label: ar ? 'نطاق أرقام (من / إلى)' : 'Numeric Min / Max Range' },
      { value: 'checkbox', label: ar ? 'قائمة أرقام محددة' : 'Preset Number Checkboxes' },
    ]
  }
  return [
    { value: 'checkbox', label: ar ? 'مربعات اختيار' : 'Checkboxes / Pills' },
    { value: 'swatch', label: ar ? 'مربعات ألوان (Swatch)' : 'Color Swatches' },
  ]
}

const allowedWidgetOptions = computed(() => getAllowedWidgetsForType(attrForm.value.type))

const showAttrUnitFields = computed(() => attrForm.value.type !== 'boolean')
const showAttrOptionsBox = computed(
  () =>
    attrForm.value.type === 'enum' ||
    attrForm.value.type === 'multi_enum' ||
    (attrForm.value.type === 'number' && attrForm.value.widget === 'checkbox'),
)

function setAttrType(val: string | number | boolean | null | undefined) {
  if (val === 'enum' || val === 'multi_enum' || val === 'number' || val === 'boolean') {
    attrForm.value.type = val
    const allowed = getAllowedWidgetsForType(val)
    if (!allowed.some((w) => w.value === attrForm.value.widget)) {
      attrForm.value.widget = allowed[0]?.value || 'checkbox'
    }
    if (val === 'boolean') {
      attrForm.value.unit = { en: '', ar: '' }
      attrForm.value.options = []
    }
  }
}

function setAttrWidget(val: string | number | boolean | null | undefined) {
  if (val === 'checkbox' || val === 'swatch' || val === 'range' || val === 'toggle') {
    attrForm.value.widget = val
  }
}

// Computed inherited attribute codes from parent hierarchy (top-down honoring parent exclusions)
const inheritedTemplateCodes = computed<string[]>(() => {
  const byId = new Map(flatCategories.value.map((c) => [c._id, c]))
  const chain: Category[] = []
  let curId = catForm.value.parentCategory
  const visited = new Set<string>()

  while (curId && !visited.has(curId) && byId.has(curId)) {
    visited.add(curId)
    const node = byId.get(curId)!
    chain.push(node)
    const p = node.parentCategory
    curId = typeof p === 'object' && p !== null ? p._id : p || null
  }

  const collected = new Set<string>()
  for (const node of chain.reverse()) {
    if (Array.isArray(node.specTemplate)) {
      for (const item of node.specTemplate) {
        collected.add(item.attributeCode)
      }
    }
    if (Array.isArray(node.excludedAttributes)) {
      for (const ex of node.excludedAttributes) {
        collected.delete(ex)
      }
    }
  }
  return Array.from(collected)
})

function isTemplateAttributeChecked(code: string): boolean {
  const isDirect = catForm.value.specTemplate.some((t) => t.attributeCode === code)
  const isInherited = inheritedTemplateCodes.value.includes(code)
  const isExcluded = catForm.value.excludedAttributes.includes(code)
  return isDirect || (isInherited && !isExcluded)
}

function toggleTemplateAttribute(code: string) {
  const isInherited = inheritedTemplateCodes.value.includes(code)
  const currentlyChecked = isTemplateAttributeChecked(code)

  if (currentlyChecked) {
    // Remove direct assignment if present
    const directIdx = catForm.value.specTemplate.findIndex((t) => t.attributeCode === code)
    if (directIdx > -1) {
      catForm.value.specTemplate.splice(directIdx, 1)
    }
    // If inherited from parent, record in excludedAttributes so Product Edit omits it
    if (isInherited && !catForm.value.excludedAttributes.includes(code)) {
      catForm.value.excludedAttributes.push(code)
    }
  } else {
    // Re-enable (un-exclude if inherited, otherwise add directly)
    catForm.value.excludedAttributes = catForm.value.excludedAttributes.filter((c) => c !== code)
    if (!isInherited) {
      catForm.value.specTemplate.push({
        attributeCode: code,
        required: false,
        filterOrder: catForm.value.specTemplate.length + 1,
      })
    }
  }
}

// Attribute Modal State
const isAttrModalOpen = ref<boolean>(false)
const isEditingAttr = ref<boolean>(false)
const editingAttrId = ref<string | null>(null)
const isSavingAttr = ref<boolean>(false)
const showOptionKeys = ref<boolean>(false)
const attrFormError = ref<string>('')
const attrFieldErrors = ref<{ labelEn?: boolean; labelAr?: boolean }>({})

const showAttrValueCol = computed(() => attrForm.value.type === 'number' || showOptionKeys.value)

const attrForm = ref({
  code: '',
  label: { en: '', ar: '' },
  type: 'enum' as AttributeValueType,
  unit: { en: '', ar: '' },
  widget: 'checkbox' as AttributeFilterWidget,
  showCollapsed: false,
  sortOrder: 0,
  variantAxis: false,
  options: [] as AttributeOption[],
})

// Category Drawer File Upload State
const catFileInput = ref<HTMLInputElement | null>(null)
const catImageFile = ref<File | null>(null)
const catImagePreview = ref<string>('')

// Brand Modal State
const isBrandModalOpen = ref<boolean>(false)
const isEditingBrand = ref<boolean>(false)
const editingBrandId = ref<string | null>(null)
const isSavingBrand = ref<boolean>(false)
const brandFileInput = ref<HTMLInputElement | null>(null)
const brandLogoFile = ref<File | null>(null)
const brandLogoPreview = ref<string>('')

function onTableRowClick(event: MouseEvent, action: () => void) {
  const target = event.target as HTMLElement | null
  if (target?.closest('button, a, input, select, textarea, label')) return
  action()
}

function resolveMediaUrl(src?: string): string {
  if (!src) return ''
  if (src.startsWith('http') || src.startsWith('blob:') || src.startsWith('data:')) return src
  return `${API_BASE}${src}`
}

function onCatImageSelected(event: Event) {
  const target = event.target as HTMLInputElement | null
  if (target?.files?.[0]) {
    catImageFile.value = target.files[0]
    catImagePreview.value = URL.createObjectURL(target.files[0])
  }
}

function onCatImageUrlInput() {
  catImageFile.value = null
  catImagePreview.value = catForm.value.image
}

function clearCatImage() {
  catImageFile.value = null
  catImagePreview.value = ''
  catForm.value.image = ''
}

function onBrandLogoSelected(event: Event) {
  const target = event.target as HTMLInputElement | null
  if (target?.files?.[0]) {
    brandLogoFile.value = target.files[0]
    brandLogoPreview.value = URL.createObjectURL(target.files[0])
  }
}

function onBrandLogoUrlInput() {
  brandLogoFile.value = null
  brandLogoPreview.value = brandForm.value.logoUrl
}

function clearBrandLogo() {
  brandLogoFile.value = null
  brandLogoPreview.value = ''
  brandForm.value.logoUrl = ''
}

const brandForm = ref({
  name: { en: '', ar: '' },
  description: { en: '', ar: '' },
  slug: '',
  logoUrl: '',
  isPartner: true,
  isFeatured: false,
})

// Fetch data
async function loadCategories() {
  isLoading.value = true
  try {
    const [treeRes, flatRes] = await Promise.all([
      fetch(`${API_BASE}/api/categories/tree`),
      fetch(`${API_BASE}/api/categories`),
    ])

    if (treeRes.ok) categoriesTree.value = await treeRes.json()
    if (flatRes.ok) flatCategories.value = await flatRes.json()
  } catch (err) {
    console.error('Failed to load categories', err)
  } finally {
    isLoading.value = false
  }
}

async function loadBrands() {
  try {
    const res = await fetch(`${API_BASE}/api/brands`)
    if (res.ok) brands.value = await res.json()
  } catch (err) {
    console.error('Failed to load brands', err)
  }
}

async function loadAttributes() {
  try {
    const res = await fetch(`${API_BASE}/api/attributes`)
    if (res.ok) attributes.value = await res.json()
  } catch (err) {
    console.error('Failed to load attributes', err)
  }
}

async function seedDefaultAttributes() {
  try {
    const res = await fetch(`${API_BASE}/api/attributes/seed-defaults`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${authStore.token}` },
    })
    if (res.ok) attributes.value = await res.json()
  } catch (err) {
    console.error('Failed to seed default attributes', err)
  }
}

// Category Drawer Helpers
function openNewCategoryDrawer(
  parentCatId?: string,
  tier: 'category' | 'subcategory' = 'subcategory',
) {
  isEditingCat.value = false
  editingCatId.value = null
  catImageFile.value = null
  catImagePreview.value = ''
  catForm.value = {
    name: { en: '', ar: '' },
    description: { en: '', ar: '' },
    slug: '',
    tier: parentCatId ? tier : 'category',
    parentCategory: parentCatId || null,
    specTemplate: [],
    excludedAttributes: [],
    displayOrder: flatCategories.value.length + 1,
    isFeatured: false,
    image: '',
  }
  isCatDrawerOpen.value = true
}

function openEditCategoryDrawer(cat: Category) {
  isEditingCat.value = true
  editingCatId.value = cat._id
  catImageFile.value = null
  catImagePreview.value = cat.image || ''
  const resolvedParent =
    typeof cat.parentCategory === 'object' && cat.parentCategory !== null
      ? (cat.parentCategory as Category)._id
      : cat.parentCategory || null
  catForm.value = {
    name: typeof cat.name === 'object' ? { ...cat.name } : { en: cat.name, ar: cat.name },
    description:
      typeof cat.description === 'object'
        ? { ...cat.description }
        : { en: cat.description || '', ar: cat.description || '' },
    slug: cat.slug,
    tier: cat.tier === 'subcategory' || resolvedParent ? 'subcategory' : 'category',
    parentCategory: resolvedParent,
    specTemplate: Array.isArray(cat.specTemplate) ? cat.specTemplate.map((s) => ({ ...s })) : [],
    excludedAttributes: Array.isArray(cat.excludedAttributes) ? [...cat.excludedAttributes] : [],
    displayOrder: cat.displayOrder || 1,
    isFeatured: !!cat.isFeatured,
    image: cat.image || '',
  }
  isCatDrawerOpen.value = true
}

function closeCatDrawer() {
  isCatDrawerOpen.value = false
  editingCatId.value = null
  catImageFile.value = null
  catImagePreview.value = ''
}

function onCatNameChange() {
  if (!isEditingCat.value && catForm.value.name.en) {
    catForm.value.slug = catForm.value.name.en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
  }
}

async function saveCategory() {
  if (!catForm.value.name.en || !catForm.value.name.ar) {
    alert(
      isAr.value
        ? 'يرجى إدخال اسم التصنيف باللغتين الإنجليزية والعربية.'
        : 'Please provide both English and Arabic category names.',
    )
    return
  }
  if (catForm.value.tier === 'subcategory' && !catForm.value.parentCategory) {
    alert(
      isAr.value
        ? 'يرجى اختيار التصنيف الرئيسي الأب.'
        : 'Please select a parent category for the subcategory.',
    )
    return
  }

  const normalizedParent = catForm.value.tier === 'category' ? null : catForm.value.parentCategory

  isSavingCat.value = true
  try {
    const url = isEditingCat.value
      ? `${API_BASE}/api/categories/${editingCatId.value}`
      : `${API_BASE}/api/categories`
    const method = isEditingCat.value ? 'PUT' : 'POST'

    let res: Response
    if (catImageFile.value) {
      const formData = new FormData()
      formData.append('name', JSON.stringify(catForm.value.name))
      formData.append('description', JSON.stringify(catForm.value.description))
      formData.append('slug', catForm.value.slug)
      formData.append('tier', catForm.value.tier)
      formData.append('parentCategory', normalizedParent || '')
      formData.append('specTemplate', JSON.stringify(catForm.value.specTemplate))
      formData.append('excludedAttributes', JSON.stringify(catForm.value.excludedAttributes))
      formData.append('displayOrder', String(catForm.value.displayOrder))
      formData.append('isFeatured', String(catForm.value.isFeatured))
      formData.append('image', catImageFile.value)
      res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: formData,
      })
    } else {
      res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authStore.token}`,
        },
        body: JSON.stringify({
          name: catForm.value.name,
          description: catForm.value.description,
          slug: catForm.value.slug,
          tier: catForm.value.tier,
          parentCategory: normalizedParent,
          specTemplate: catForm.value.specTemplate,
          excludedAttributes: catForm.value.excludedAttributes,
          displayOrder: catForm.value.displayOrder,
          isFeatured: catForm.value.isFeatured,
          image: catForm.value.image,
        }),
      })
    }

    if (res.ok) {
      closeCatDrawer()
      await loadCategories()
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to save category')
    }
  } catch (err) {
    console.error('Error saving category', err)
  } finally {
    isSavingCat.value = false
  }
}

async function deleteCategory(cat: Category) {
  const name =
    typeof cat.name === 'object'
      ? isAr.value
        ? cat.name.ar || cat.name.en
        : cat.name.en || cat.name.ar
      : cat.name
  const confirmed = await confirmStore.confirm({
    title: isAr.value ? 'حذف القسم' : 'Delete Category',
    message: isAr.value
      ? `هل أنت متأكد من حذف القسم "${name}"؟`
      : `Are you sure you want to delete category "${name}"?`,
    confirmLabel: isAr.value ? 'حذف' : 'Delete',
    cancelLabel: isAr.value ? 'إلغاء' : 'Cancel',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    const res = await fetch(`${API_BASE}/api/categories/${cat._id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (res.ok) {
      await loadCategories()
      toastStore.showToast({
        type: 'info',
        title: isAr.value ? 'تم حذف القسم' : 'Category Deleted',
        subtitle: name,
      })
    } else {
      const err = await res.json()
      toastStore.showToast({
        type: 'error',
        title: err.message || (isAr.value ? 'فشل حذف القسم' : 'Failed to delete category'),
      })
    }
  } catch (err) {
    console.error('Failed to delete category', err)
  }
}

// Brand Helpers
function openNewBrandModal() {
  isEditingBrand.value = false
  editingBrandId.value = null
  brandLogoFile.value = null
  brandLogoPreview.value = ''
  brandForm.value = {
    name: { en: '', ar: '' },
    description: { en: '', ar: '' },
    slug: '',
    logoUrl: '',
    isPartner: true,
    isFeatured: false,
  }
  isBrandModalOpen.value = true
}

function resolveBrandName(b: Brand, lang: 'en' | 'ar'): string {
  if (!b.name) return b.slug || ''
  if (typeof b.name === 'string') return b.name
  return (lang === 'ar' ? b.name.ar || b.name.en : b.name.en || b.name.ar) || b.slug || ''
}

function getBrandInitials(b: Brand): string {
  const label = resolveBrandName(b, 'en') || 'BR'
  return label.slice(0, 2).toUpperCase()
}

function openEditBrandModal(b: Brand) {
  isEditingBrand.value = true
  editingBrandId.value = b._id
  brandLogoFile.value = null
  brandLogoPreview.value = b.logoUrl || b.image || ''
  const rawName = b.name as { en?: string; ar?: string } | string | undefined | null
  brandForm.value = {
    name:
      rawName && typeof rawName === 'object'
        ? { en: rawName.en || '', ar: rawName.ar || '' }
        : { en: rawName || '', ar: rawName || '' },
    description:
      typeof b.description === 'object' && b.description
        ? { ...b.description }
        : { en: b.description || '', ar: b.description || '' },
    slug: b.slug || '',
    logoUrl: b.logoUrl || b.image || '',
    isPartner: !!b.isPartner,
    isFeatured: !!b.isFeatured,
  }
  isBrandModalOpen.value = true
}

function closeBrandModal() {
  isBrandModalOpen.value = false
  editingBrandId.value = null
  brandLogoFile.value = null
  brandLogoPreview.value = ''
}

function onBrandNameChange() {
  if (!isEditingBrand.value && brandForm.value.name.en) {
    brandForm.value.slug = brandForm.value.name.en
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
  }
}

async function saveBrand() {
  if (!brandForm.value.name.en || !brandForm.value.name.ar) {
    alert('Please provide both English and Arabic brand names.')
    return
  }

  isSavingBrand.value = true
  try {
    const url = isEditingBrand.value
      ? `${API_BASE}/api/brands/${editingBrandId.value}`
      : `${API_BASE}/api/brands`
    const method = isEditingBrand.value ? 'PUT' : 'POST'

    let res: Response
    if (brandLogoFile.value) {
      const formData = new FormData()
      formData.append('name', JSON.stringify(brandForm.value.name))
      formData.append('description', JSON.stringify(brandForm.value.description))
      formData.append('slug', brandForm.value.slug)
      formData.append('isPartner', String(brandForm.value.isPartner))
      formData.append('isFeatured', String(brandForm.value.isFeatured))
      formData.append('image', brandLogoFile.value)
      res = await fetch(url, {
        method,
        headers: { Authorization: `Bearer ${authStore.token}` },
        body: formData,
      })
    } else {
      res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authStore.token}`,
        },
        body: JSON.stringify({
          name: brandForm.value.name,
          description: brandForm.value.description,
          slug: brandForm.value.slug,
          logoUrl: brandForm.value.logoUrl,
          image: brandForm.value.logoUrl,
          isPartner: brandForm.value.isPartner,
          isFeatured: brandForm.value.isFeatured,
        }),
      })
    }

    if (res.ok) {
      closeBrandModal()
      await loadBrands()
    } else {
      const err = await res.json()
      alert(err.message || 'Failed to save brand')
    }
  } catch (err) {
    console.error('Error saving brand', err)
  } finally {
    isSavingBrand.value = false
  }
}

async function deleteBrand(b: Brand) {
  const name =
    typeof b.name === 'object'
      ? isAr.value
        ? b.name.ar || b.name.en
        : b.name.en || b.name.ar
      : b.name
  const confirmed = await confirmStore.confirm({
    title: isAr.value ? 'حذف الماركة' : 'Delete Brand',
    message: isAr.value
      ? `هل أنت متأكد من حذف الماركة "${name}"؟`
      : `Are you sure you want to delete brand "${name}"?`,
    confirmLabel: isAr.value ? 'حذف' : 'Delete',
    cancelLabel: isAr.value ? 'إلغاء' : 'Cancel',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    const res = await fetch(`${API_BASE}/api/brands/${b._id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${authStore.token}`,
      },
    })

    if (res.ok) {
      await loadBrands()
      toastStore.showToast({
        type: 'info',
        title: isAr.value ? 'تم حذف الماركة' : 'Brand Deleted',
        subtitle: name,
      })
    } else {
      const err = await res.json()
      toastStore.showToast({
        type: 'error',
        title: err.message || (isAr.value ? 'فشل حذف الماركة' : 'Failed to delete brand'),
      })
    }
  } catch (err) {
    console.error('Failed to delete brand', err)
  }
}

// Attribute Definition Modal Helpers
function openNewAttrModal() {
  isEditingAttr.value = false
  editingAttrId.value = null
  showOptionKeys.value = false
  attrFormError.value = ''
  attrFieldErrors.value = {}
  attrForm.value = {
    code: '',
    label: { en: '', ar: '' },
    type: 'enum',
    unit: { en: '', ar: '' },
    widget: 'checkbox',
    showCollapsed: false,
    sortOrder: attributes.value.length + 1,
    variantAxis: false,
    options: [],
  }
  isAttrModalOpen.value = true
}

function openEditAttrModal(a: AttributeDefinition) {
  isEditingAttr.value = true
  editingAttrId.value = a._id || a.code
  showOptionKeys.value = false
  attrFormError.value = ''
  attrFieldErrors.value = {}
  attrForm.value = {
    code: a.code,
    label: { ...a.label },
    type: a.type,
    unit: a.unit ? { ...a.unit } : { en: '', ar: '' },
    widget: a.filterConfig?.widget || 'checkbox',
    showCollapsed: !!a.filterConfig?.showCollapsed,
    sortOrder: a.filterConfig?.sortOrder || 0,
    variantAxis: !!a.variantAxis,
    options: Array.isArray(a.options)
      ? a.options.map((o) => ({
          ...o,
          colorHex: o.colorHex || '#121110',
          label: { ...o.label },
        }))
      : [],
  }
  // Ensure widget stays compatible with type
  const allowed = getAllowedWidgetsForType(attrForm.value.type)
  if (!allowed.some((w) => w.value === attrForm.value.widget)) {
    attrForm.value.widget = allowed[0]?.value || 'checkbox'
  }
  isAttrModalOpen.value = true
}

function closeAttrModal() {
  isAttrModalOpen.value = false
  editingAttrId.value = null
  attrFormError.value = ''
  attrFieldErrors.value = {}
}

function addAttrOption() {
  attrForm.value.options.push({
    value: '',
    label: { en: '', ar: '' },
    colorHex: attrForm.value.widget === 'swatch' ? '#121110' : '',
    order: attrForm.value.options.length + 1,
  })
}

function onNumericOptionValueInput(opt: AttributeOption) {
  if (attrForm.value.type !== 'number') return
  const vStr = String(opt.value ?? '').trim()
  if (!opt.label.en || /^\d+(\.\d+)?$/.test(opt.label.en.trim())) {
    opt.label.en = vStr
  }
  if (!opt.label.ar || /^\d+(\.\d+)?$/.test(opt.label.ar.trim())) {
    opt.label.ar = vStr
  }
}

function removeAttrOption(idx: number) {
  attrForm.value.options.splice(idx, 1)
}

function onSwatchColorPick(opt: AttributeOption, event: Event) {
  const input = event.target as HTMLInputElement | null
  if (input) opt.colorHex = input.value
}

function buildSafeOptionKey(rawLabel: string, fallbackIndex: number): string {
  const rawTrimmed = rawLabel.trim()
  if (!/[a-zA-Z0-9]/.test(rawTrimmed)) {
    return `opt_${fallbackIndex + 1}`
  }
  const cleaned = rawTrimmed
    .toLowerCase()
    .replace(/&/g, '_and_')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
  return cleaned || `opt_${fallbackIndex + 1}`
}

async function saveAttribute() {
  attrFormError.value = ''
  attrFieldErrors.value = {}

  const enMissing = !attrForm.value.label.en.trim()
  const arMissing = !attrForm.value.label.ar.trim()
  if (enMissing || arMissing) {
    attrFieldErrors.value = { labelEn: enMissing, labelAr: arMissing }
    attrFormError.value = isAr.value
      ? 'يرجى إدخال اسم الخاصية باللغتين الإنجليزية والعربية.'
      : 'Please provide both English and Arabic attribute labels.'
    return
  }

  // Validate numeric option rows before calling API
  if (attrForm.value.type === 'number' && showAttrOptionsBox.value) {
    for (const o of attrForm.value.options) {
      const candidate = String(o.value ?? '').trim() || o.label.en.trim() || o.label.ar.trim()
      if (candidate && !Number.isFinite(Number(candidate))) {
        attrFormError.value = isAr.value
          ? `القيمة "${candidate}" غير صالحة لنوع رقمي. يرجى إدخال أرقام فقط.`
          : `Invalid numeric option "${candidate}". Numeric attributes accept numbers only.`
        return
      }
    }
  }

  isSavingAttr.value = true
  try {
    const usedKeys = new Set<string>()
    const cleanOptions = showAttrOptionsBox.value
      ? attrForm.value.options
          .filter((o) => String(o.value ?? '').trim() || o.label.en.trim() || o.label.ar.trim())
          .map((o, idx) => {
            const rawExplicit = String(o.value ?? '')
              .trim()
              .replace(/&/g, '_and_')
              .replace(/[,?#=]/g, '_')
              .replace(/\s+/g, ' ')

            let baseKey: string
            if (attrForm.value.type === 'number') {
              const numVal = Number(rawExplicit || o.label.en.trim() || o.label.ar.trim())
              baseKey = String(numVal)
            } else {
              baseKey =
                rawExplicit || buildSafeOptionKey(o.label.en.trim() || o.label.ar.trim(), idx)
            }

            let finalKey = baseKey
            let dup = 2
            while (usedKeys.has(finalKey)) {
              finalKey = `${baseKey}_${dup}`
              dup += 1
            }
            usedKeys.add(finalKey)

            return {
              value: finalKey,
              label: {
                en: o.label.en.trim() || finalKey,
                ar: o.label.ar.trim() || o.label.en.trim() || finalKey,
              },
              colorHex: attrForm.value.widget === 'swatch' ? o.colorHex?.trim() || '#121110' : '',
              order: Number(o.order || idx + 1),
            }
          })
      : []

    const payload = {
      code: attrForm.value.code.trim(),
      label: {
        en: attrForm.value.label.en.trim(),
        ar: attrForm.value.label.ar.trim(),
      },
      type: attrForm.value.type,
      unit: showAttrUnitFields.value
        ? {
            en: attrForm.value.unit.en.trim(),
            ar: attrForm.value.unit.ar.trim() || attrForm.value.unit.en.trim(),
          }
        : { en: '', ar: '' },
      variantAxis: attrForm.value.variantAxis,
      filterConfig: {
        enabled: true,
        widget: attrForm.value.widget,
        showCollapsed: attrForm.value.showCollapsed,
        sortOrder: Number(attrForm.value.sortOrder || 0),
      },
      options: cleanOptions,
    }

    const url = isEditingAttr.value
      ? `${API_BASE}/api/attributes/${editingAttrId.value}`
      : `${API_BASE}/api/attributes`
    const method = isEditingAttr.value ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authStore.token}`,
      },
      body: JSON.stringify(payload),
    })

    if (res.ok) {
      closeAttrModal()
      await loadAttributes()
    } else {
      const err = await res.json().catch(() => ({}))
      attrFormError.value = err.message || 'Failed to save attribute'
    }
  } catch (err) {
    attrFormError.value = err instanceof Error ? err.message : 'Failed to save attribute'
  } finally {
    isSavingAttr.value = false
  }
}

async function deleteAttribute(a: AttributeDefinition) {
  const name = isAr.value ? a.label.ar || a.label.en : a.label.en || a.label.ar
  const confirmed = await confirmStore.confirm({
    title: isAr.value ? 'حذف الخاصية' : 'Delete Specification Attribute',
    message: isAr.value
      ? `هل أنت متأكد من حذف خاصية المواصفات "${name}"؟`
      : `Delete specification attribute "${name}"?`,
    confirmLabel: isAr.value ? 'حذف' : 'Delete',
    cancelLabel: isAr.value ? 'إلغاء' : 'Cancel',
    tone: 'danger',
  })
  if (!confirmed) return

  try {
    const res = await fetch(`${API_BASE}/api/attributes/${a._id || a.code}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authStore.token}` },
    })
    if (res.ok) {
      await loadAttributes()
      toastStore.showToast({
        type: 'info',
        title: isAr.value ? 'تم حذف الخاصية' : 'Attribute Deleted',
        subtitle: name,
      })
    } else {
      const err = await res.json()
      toastStore.showToast({
        type: 'error',
        title: err.message || (isAr.value ? 'فشل حذف الخاصية' : 'Failed to delete attribute'),
      })
    }
  } catch (err) {
    console.error('Failed to delete attribute', err)
  }
}

function applyDeepLinkEditFromQuery() {
  const tab = route.query.tab
  if (tab === 'brands' || tab === 'attributes' || tab === 'categories') {
    activeTab.value = tab
  }
  const catId = typeof route.query.editCategory === 'string' ? route.query.editCategory : ''
  if (catId && flatCategories.value.length > 0) {
    const matchedCat = flatCategories.value.find((c) => c._id === catId || c.slug === catId)
    if (matchedCat) {
      activeTab.value = 'categories'
      openEditCategoryDrawer(matchedCat)
    }
  }
  const brandId = typeof route.query.editBrand === 'string' ? route.query.editBrand : ''
  if (brandId && brands.value.length > 0) {
    const matchedBrand = brands.value.find((b) => b._id === brandId || b.slug === brandId)
    if (matchedBrand) {
      activeTab.value = 'brands'
      openEditBrandModal(matchedBrand)
    }
  }
}

watch(
  () => route.query,
  () => {
    applyDeepLinkEditFromQuery()
  },
)

onMounted(async () => {
  await Promise.all([loadCategories(), loadBrands(), loadAttributes()])
  applyDeepLinkEditFromQuery()
})
</script>

<template>
  <AdminLayout
    :breadcrumbs="[
      { label: isAr ? 'الكتالوج' : 'Catalog' },
      { label: isAr ? 'الأقسام والعلامات التجارية' : 'Categories & Brands' },
    ]"
    active-nav="categories"
  >
    <div class="categories-page">
      <!-- Title Bar -->
      <div class="dash-title-bar">
        <div class="title-details">
          <h1 class="dash-title">
            {{ isAr ? 'الأقسام والمواصفات والماركات' : 'Categories, Specs & Brands' }}
          </h1>
        </div>

        <div class="action-buttons">
          <button
            v-if="activeTab === 'categories'"
            class="btn-primary"
            @click="openNewCategoryDrawer()"
          >
            <span class="material-symbols-outlined icon-sm">add</span>
            <span>{{ isAr ? 'إضافة قسم جديد' : 'Add New Category' }}</span>
          </button>
          <button
            v-else-if="activeTab === 'brands'"
            class="btn-primary"
            @click="openNewBrandModal()"
          >
            <span class="material-symbols-outlined icon-sm">add</span>
            <span>{{ isAr ? 'إضافة ماركة جديدة' : 'Add New Brand' }}</span>
          </button>
          <div v-else class="attr-header-actions">
            <button
              v-if="attributes.length === 0"
              class="btn-secondary"
              @click="seedDefaultAttributes()"
            >
              <span>{{ isAr ? 'استيراد المواصفات القياسية' : 'Seed Standard Specs' }}</span>
            </button>
            <button class="btn-primary" @click="openNewAttrModal()">
              <span class="material-symbols-outlined icon-sm">add</span>
              <span>{{ isAr ? 'إضافة مواصفة جديدة' : 'Add Specification' }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Tab Switcher -->
      <div class="tab-bar">
        <button
          class="tab-btn"
          :class="{ active: activeTab === 'categories' }"
          @click="activeTab = 'categories'"
        >
          <span class="material-symbols-outlined icon-sm">folder_open</span>
          <span
            >{{ isAr ? 'الأقسام والتصنيفات الفرعية' : 'Categories & Subcategories' }} ({{
              flatCategories.length
            }})</span
          >
        </button>

        <button
          class="tab-btn"
          :class="{ active: activeTab === 'brands' }"
          @click="activeTab = 'brands'"
        >
          <span class="material-symbols-outlined icon-sm">verified</span>
          <span>{{ isAr ? 'الماركات' : 'Brands' }} ({{ brands.length }})</span>
        </button>

        <button
          class="tab-btn"
          :class="{ active: activeTab === 'attributes' }"
          @click="activeTab = 'attributes'"
        >
          <span class="material-symbols-outlined icon-sm">tune</span>
          <span
            >{{ isAr ? 'خصائص ومواصفات الفلاتر' : 'Specs & Filter Attributes' }} ({{
              attributes.length
            }})</span
          >
        </button>
      </div>

      <!-- Categories Tab Content -->
      <div v-if="activeTab === 'categories'" class="tab-content">
        <div class="table-frame">
          <div v-if="isLoading" class="loading-state">
            <span class="material-symbols-outlined spinner">progress_activity</span>
            <span>{{ isAr ? 'جاري تحميل شجرة الأقسام...' : 'Loading categories tree...' }}</span>
          </div>

          <div v-else-if="flatCategories.length === 0" class="empty-state">
            <span class="material-symbols-outlined empty-icon">folder_off</span>
            <h3>{{ isAr ? 'لا توجد أقسام مسجلة' : 'No Categories Configured' }}</h3>
            <p>
              {{
                isAr
                  ? 'أنشئ أول قسم لتهيئة هيكل المتجر.'
                  : 'Create your first category to organize the store.'
              }}
            </p>
            <button class="btn-primary mt-4" @click="openNewCategoryDrawer()">
              {{ isAr ? 'إضافة قسم' : 'Add Category' }}
            </button>
          </div>

          <div v-else class="table-container">
            <table class="tax-table">
              <thead>
                <tr>
                  <th>{{ isAr ? 'اسم القسم' : 'Category Name' }}</th>
                  <th>{{ isAr ? 'المستوى' : 'Level' }}</th>
                  <th>{{ isAr ? 'الرابط (Slug)' : 'Storefront Slug' }}</th>
                  <th>{{ isAr ? 'الترتيب' : 'Menu Order' }}</th>
                  <th>{{ isAr ? 'الحالة' : 'Status' }}</th>
                  <th class="text-right">{{ isAr ? 'الإجراءات' : 'Actions' }}</th>
                </tr>
              </thead>
              <tbody>
                <!-- Recursive / Hierarchical rows -->
                <template v-for="dept in categoriesTree" :key="dept._id">
                  <!-- Main Category Row -->
                  <tr
                    class="row-dept is-clickable"
                    @click="onTableRowClick($event, () => openEditCategoryDrawer(dept))"
                  >
                    <td>
                      <div class="cat-name-cell">
                        <span class="material-symbols-outlined text-gold">folder</span>
                        <span class="font-semibold text-main">{{
                          typeof dept.name === 'object'
                            ? isAr
                              ? dept.name.ar || dept.name.en
                              : dept.name.en || dept.name.ar
                            : dept.name
                        }}</span>
                        <span class="ar-name"
                          >({{
                            typeof dept.name === 'object'
                              ? isAr
                                ? dept.name.en
                                : dept.name.ar
                              : ''
                          }})</span
                        >
                      </div>
                    </td>
                    <td>
                      <span class="badge-tier badge-dept">{{
                        isAr ? 'تصنيف رئيسي' : 'Category'
                      }}</span>
                    </td>
                    <td>
                      <span class="font-mono text-primary">/categories/{{ dept.slug }}</span>
                    </td>
                    <td>
                      <span class="font-mono text-center block">{{ dept.displayOrder || 1 }}</span>
                    </td>
                    <td>
                      <span class="badge-status badge-emerald">{{
                        isAr ? 'منشور' : 'Published'
                      }}</span>
                    </td>
                    <td class="text-right">
                      <div class="action-cell">
                        <RouterLink
                          v-if="dept.slug"
                          :to="`/categories/${dept.slug}`"
                          target="_blank"
                          class="btn-table-action"
                          :title="isAr ? 'عرض في المتجر' : 'View in Store'"
                          @click.stop
                        >
                          <span class="material-symbols-outlined icon-xs">open_in_new</span>
                        </RouterLink>
                        <button class="btn-table-action" @click.stop="openEditCategoryDrawer(dept)">
                          {{ isAr ? 'تعديل' : 'Edit' }}
                        </button>
                        <button
                          class="btn-table-gold"
                          @click.stop="openNewCategoryDrawer(dept._id, 'subcategory')"
                        >
                          <span class="material-symbols-outlined icon-xs">add</span>
                          <span>{{ isAr ? 'فرعي' : 'Sub' }}</span>
                        </button>
                        <button
                          class="btn-del"
                          :title="isAr ? 'حذف' : 'Delete'"
                          @click.stop="deleteCategory(dept)"
                        >
                          <span class="material-symbols-outlined icon-xs">delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>

                  <!-- Child Subcategories -->
                  <template v-for="child in dept.children" :key="child._id">
                    <tr
                      class="row-cat is-clickable"
                      @click="onTableRowClick($event, () => openEditCategoryDrawer(child))"
                    >
                      <td class="cell-indent-1">
                        <div class="cat-name-cell">
                          <span class="material-symbols-outlined icon-sm text-secondary"
                            >subdirectory_arrow_right</span
                          >
                          <span class="font-medium text-main">{{
                            typeof child.name === 'object'
                              ? isAr
                                ? child.name.ar || child.name.en
                                : child.name.en || child.name.ar
                              : child.name
                          }}</span>
                          <span class="ar-name"
                            >({{
                              typeof child.name === 'object'
                                ? isAr
                                  ? child.name.en
                                  : child.name.ar
                                : ''
                            }})</span
                          >
                        </div>
                      </td>
                      <td>
                        <span class="badge-tier badge-cat">{{
                          isAr ? 'تصنيف فرعي' : 'Subcategory'
                        }}</span>
                      </td>
                      <td>
                        <span class="font-mono text-secondary">/categories/{{ child.slug }}</span>
                      </td>
                      <td>
                        <span class="font-mono text-center block">{{
                          child.displayOrder || 1
                        }}</span>
                      </td>
                      <td>
                        <span class="badge-status badge-emerald">{{
                          isAr ? 'منشور' : 'Published'
                        }}</span>
                      </td>
                      <td class="text-right">
                        <div class="action-cell">
                          <RouterLink
                            v-if="child.slug"
                            :to="
                              dept.slug
                                ? `/categories/${dept.slug}/${child.slug}`
                                : `/categories/${child.slug}`
                            "
                            target="_blank"
                            class="btn-table-action"
                            :title="isAr ? 'عرض في المتجر' : 'View in Store'"
                            @click.stop
                          >
                            <span class="material-symbols-outlined icon-xs">open_in_new</span>
                          </RouterLink>
                          <button
                            class="btn-table-action"
                            @click.stop="openEditCategoryDrawer(child)"
                          >
                            {{ isAr ? 'تعديل' : 'Edit' }}
                          </button>
                          <button
                            class="btn-del"
                            :title="isAr ? 'حذف' : 'Delete'"
                            @click.stop="deleteCategory(child)"
                          >
                            <span class="material-symbols-outlined icon-xs">delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  </template>
                </template>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Brands Tab Content -->
      <div v-if="activeTab === 'brands'" class="tab-content">
        <div class="table-frame">
          <div v-if="brands.length === 0" class="empty-state">
            <span class="material-symbols-outlined empty-icon">verified</span>
            <h3>{{ isAr ? 'لا توجد ماركات مسجلة' : 'No Brands Configured' }}</h3>
            <p>
              {{
                isAr
                  ? 'أضف ماركات الإنارة مثل Hylumen، فيليبس، أو أوسرام.'
                  : 'Add lighting brands like Hylumen, Philips, or Osram.'
              }}
            </p>
            <button class="btn-primary mt-4" @click="openNewBrandModal()">
              {{ isAr ? 'إضافة ماركة جديدة' : 'Add Brand' }}
            </button>
          </div>

          <div v-else class="table-container">
            <table class="tax-table">
              <thead>
                <tr>
                  <th>{{ isAr ? 'الماركة والشعار' : 'Brand & Logo' }}</th>
                  <th>{{ isAr ? 'الصفحة الرئيسية' : 'Homepage' }}</th>
                  <th>{{ isAr ? 'الرابط (Slug)' : 'Storefront Slug' }}</th>
                  <th class="text-right">{{ isAr ? 'الإجراءات' : 'Actions' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="b in brands"
                  :key="b._id"
                  class="brand-row is-clickable"
                  @click="onTableRowClick($event, () => openEditBrandModal(b))"
                >
                  <td>
                    <div class="brand-cell">
                      <img
                        v-if="b.logoUrl || b.image"
                        :src="resolveMediaUrl(b.logoUrl || b.image)"
                        :alt="resolveBrandName(b, 'en')"
                        class="brand-logo-img"
                      />
                      <div v-else class="brand-logo-fallback">
                        {{ getBrandInitials(b) }}
                      </div>
                      <div class="brand-meta">
                        <span class="font-semibold text-main">{{
                          resolveBrandName(b, isAr ? 'ar' : 'en')
                        }}</span>
                        <span class="ar-name">{{
                          typeof b.name === 'object' && b.name
                            ? isAr
                              ? b.name.en || ''
                              : b.name.ar || ''
                            : ''
                        }}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span v-if="b.isPartner" class="badge-status badge-emerald">{{
                      isAr ? 'ظاهر بالرئيسية' : 'Shown on Homepage'
                    }}</span>
                    <span v-else class="badge-status badge-gray">{{
                      isAr ? 'الكتالوج فقط' : 'Catalog Only'
                    }}</span>
                  </td>
                  <td>
                    <span class="font-mono text-secondary">{{
                      b.slug ? `/brands/${b.slug}` : '—'
                    }}</span>
                  </td>
                  <td class="text-right">
                    <div class="action-cell">
                      <RouterLink
                        v-if="b.slug"
                        :to="`/brands/${b.slug}`"
                        target="_blank"
                        class="btn-table-action"
                        :title="isAr ? 'عرض في المتجر' : 'View in Store'"
                        @click.stop
                      >
                        <span class="material-symbols-outlined icon-xs">open_in_new</span>
                      </RouterLink>
                      <button class="btn-table-action" @click.stop="openEditBrandModal(b)">
                        {{ isAr ? 'تعديل' : 'Edit' }}
                      </button>
                      <button
                        class="btn-del"
                        :title="isAr ? 'حذف' : 'Delete'"
                        @click.stop="deleteBrand(b)"
                      >
                        <span class="material-symbols-outlined icon-xs">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Attributes & Specs Tab Content -->
      <div v-if="activeTab === 'attributes'" class="tab-content">
        <div class="table-frame">
          <div v-if="attributes.length === 0" class="empty-state">
            <span class="material-symbols-outlined empty-icon">tune</span>
            <h3>{{ isAr ? 'لا توجد خصائص مسجلة' : 'No Specification Attributes Configured' }}</h3>
            <p>
              {{
                isAr
                  ? 'أنشئ مواصفات مخصصة (مثل حرارة اللون، القدرة، أو تصنيف حماية IP) لربطها بالأقسام وظهورها تلقائياً في الفلاتر.'
                  : 'Define custom technical or visual attributes to attach to categories and power storefront filters.'
              }}
            </p>
            <button class="btn-primary mt-4" @click="seedDefaultAttributes()">
              {{ isAr ? 'استيراد المواصفات القياسية للإنارة' : 'Load Standard Attributes' }}
            </button>
          </div>

          <div v-else class="table-container">
            <table class="tax-table">
              <thead>
                <tr>
                  <th>{{ isAr ? 'الاسم' : 'Attribute Label' }}</th>
                  <th>{{ isAr ? 'المعرف (Code)' : 'Code' }}</th>
                  <th>{{ isAr ? 'النوع والأداة' : 'Type & Widget' }}</th>
                  <th>{{ isAr ? 'الخيارات' : 'Options' }}</th>
                  <th class="text-right">{{ isAr ? 'الإجراءات' : 'Actions' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="attr in attributes"
                  :key="attr.code"
                  class="row-cat is-clickable"
                  @click="onTableRowClick($event, () => openEditAttrModal(attr))"
                >
                  <td>
                    <div class="attr-label-cell">
                      <span class="font-semibold text-main">{{
                        isAr ? attr.label.ar : attr.label.en
                      }}</span>
                      <span v-if="attr.variantAxis" class="badge-tier badge-cat">{{
                        isAr ? 'محور متغيرات' : 'Variant Axis'
                      }}</span>
                    </div>
                  </td>
                  <td>
                    <span class="font-mono text-secondary">{{ attr.code }}</span>
                  </td>
                  <td>
                    <span class="badge-tier badge-sub">
                      {{ attr.type }} · {{ attr.filterConfig?.widget || 'checkbox' }}
                    </span>
                  </td>
                  <td>
                    <span class="font-mono text-secondary">
                      {{ attr.options?.length || 0 }} {{ isAr ? 'خيار' : 'options' }}
                    </span>
                  </td>
                  <td class="text-right">
                    <div class="action-cell">
                      <button class="btn-table-action" @click.stop="openEditAttrModal(attr)">
                        {{ isAr ? 'تعديل' : 'Edit' }}
                      </button>
                      <button
                        class="btn-del"
                        :title="isAr ? 'حذف' : 'Delete'"
                        @click.stop="deleteAttribute(attr)"
                      >
                        <span class="material-symbols-outlined icon-xs">delete</span>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Category Side Drawer Modal -->
    <div v-if="isCatDrawerOpen" class="drawer-backdrop" @click.self="closeCatDrawer">
      <div class="drawer-card">
        <div class="drawer-header">
          <div class="drawer-title-wrap">
            <h2 class="drawer-title">
              {{
                isAr
                  ? isEditingCat
                    ? 'تعديل القسم'
                    : 'إضافة قسم جديد'
                  : isEditingCat
                    ? 'Edit Category'
                    : 'Add New Category'
              }}
            </h2>
          </div>
          <button class="close-btn" @click="closeCatDrawer">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="drawer-body">
          <div class="input-block">
            <label class="field-label">{{ isAr ? 'مستوى التصنيف *' : 'Category Level *' }}</label>
            <AdminSelect
              :model-value="catForm.tier"
              :options="[
                { value: 'category', label: isAr ? 'تصنيف رئيسي' : 'Category' },
                { value: 'subcategory', label: isAr ? 'تصنيف فرعي' : 'Subcategory' },
              ]"
              @update:model-value="setCatTier"
            />
          </div>

          <div v-if="catForm.tier !== 'category'" class="input-block">
            <label class="field-label">{{
              isAr ? 'التصنيف الأب (الرئيسي) *' : 'Parent Category *'
            }}</label>
            <AdminSelect
              :model-value="catForm.parentCategory"
              :options="[
                {
                  value: null,
                  label: isAr ? '-- اختر التصنيف الأب --' : '-- Select Parent Category --',
                },
                ...flatCategories
                  .filter((x) => !x.parentCategory && x._id !== editingCatId)
                  .map((c) => {
                    const catName =
                      typeof c.name === 'object'
                        ? isAr
                          ? c.name.ar || c.name.en
                          : c.name.en || c.name.ar
                        : c.name
                    return { value: c._id, label: catName }
                  }),
              ]"
              @update:model-value="setCatParent"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'اسم القسم [الإنجليزية] *' : 'Category Name [English] *'
            }}</label>
            <input
              v-model="catForm.name.en"
              type="text"
              class="text-input"
              placeholder="e.g. Anti-Glare Downlights"
              @input="onCatNameChange"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'اسم القسم [العربية] *' : 'Category Name [Arabic] *'
            }}</label>
            <input
              v-model="catForm.name.ar"
              type="text"
              dir="rtl"
              class="text-input text-right"
              placeholder="مثال: داون لايت مانع للتوهج"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'الرابط الدائم (Slug) *' : 'Storefront URL Slug *'
            }}</label>
            <input
              v-model="catForm.slug"
              type="text"
              class="text-input font-mono"
              placeholder="downlights"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'ترتيب الظهور في القائمة' : 'Mega-Menu Sort Order'
            }}</label>
            <input
              v-model.number="catForm.displayOrder"
              type="number"
              min="1"
              class="text-input font-mono"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{ isAr ? 'صورة القسم' : 'Category Image' }}</label>
            <div v-if="catImagePreview" class="media-preview-row">
              <img
                :src="resolveMediaUrl(catImagePreview)"
                alt="Category preview"
                class="media-preview-thumb"
              />
              <button type="button" class="btn-secondary btn-sm" @click="clearCatImage">
                {{ isAr ? 'مسح الصورة' : 'Remove' }}
              </button>
            </div>
            <div class="upload-trigger-row">
              <input
                ref="catFileInput"
                type="file"
                accept="image/*"
                class="sr-file-input"
                @change="onCatImageSelected"
              />
              <button type="button" class="btn-upload-square" @click="catFileInput?.click()">
                <span class="material-symbols-outlined icon-xs">upload</span>
                <span>{{ isAr ? 'رفع صورة من الجهاز' : 'Upload Image File' }}</span>
              </button>
              <span v-if="catImageFile" class="file-picked-name">{{ catImageFile.name }}</span>
            </div>
            <input
              v-model="catForm.image"
              type="text"
              class="text-input font-mono mt-1"
              :placeholder="
                isAr ? 'أو الصق رابط الصورة (URL)...' : 'Or paste image URL (https://...)'
              "
              @input="onCatImageUrlInput"
            />
          </div>

          <label class="checkbox-label mt-2">
            <input v-model="catForm.isFeatured" type="checkbox" class="cb-input" />
            <span>{{ isAr ? 'تصنيف مميز' : 'Featured Category' }}</span>
          </label>

          <!-- Category Spec Filter Template -->
          <div class="template-assign-box">
            <label class="field-label">
              {{ isAr ? 'مواصفات الفلترة المخصصة للقسم' : 'Assigned Filter Specifications' }}
            </label>
            <div class="template-checks-grid">
              <label
                v-for="attr in attributes"
                :key="attr.code"
                class="checkbox-label template-check-item"
              >
                <input
                  type="checkbox"
                  class="cb-input"
                  :checked="isTemplateAttributeChecked(attr.code)"
                  @change="toggleTemplateAttribute(attr.code)"
                />
                <span>{{ isAr ? attr.label.ar : attr.label.en }}</span>
                <span
                  v-if="
                    inheritedTemplateCodes.includes(attr.code) &&
                    isTemplateAttributeChecked(attr.code)
                  "
                  class="badge-inherited"
                >
                  {{ isAr ? 'موروث' : 'Inherited' }}
                </span>
                <span
                  v-else-if="
                    inheritedTemplateCodes.includes(attr.code) &&
                    catForm.excludedAttributes.includes(attr.code)
                  "
                  class="badge-excluded"
                >
                  {{ isAr ? 'مستبعد' : 'Excluded' }}
                </span>
              </label>
            </div>
          </div>
        </div>

        <div class="drawer-footer">
          <RouterLink
            v-if="isEditingCat && catForm.slug"
            :to="`/categories/${catForm.slug}`"
            target="_blank"
            class="btn-secondary"
          >
            <span class="material-symbols-outlined icon-xs">open_in_new</span>
            <span>{{ isAr ? 'عرض في المتجر' : 'View in Store' }}</span>
          </RouterLink>
          <button class="btn-secondary" @click="closeCatDrawer">
            {{ isAr ? 'إلغاء' : 'Cancel' }}
          </button>
          <button class="btn-primary" :disabled="isSavingCat" @click="saveCategory">
            {{
              isSavingCat
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ القسم'
                  : 'Save Category'
            }}
          </button>
        </div>
      </div>
    </div>

    <!-- Brand Modal -->
    <div v-if="isBrandModalOpen" class="modal-backdrop" @click.self="closeBrandModal">
      <div class="modal-card">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <h2 class="modal-title">
              {{
                isAr
                  ? isEditingBrand
                    ? 'تعديل الماركة'
                    : 'إضافة ماركة جديدة'
                  : isEditingBrand
                    ? 'Edit Brand'
                    : 'Add New Brand'
              }}
            </h2>
          </div>
          <button class="close-btn" @click="closeBrandModal">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="modal-body">
          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'اسم الماركة [الإنجليزية] *' : 'Brand Name [English] *'
            }}</label>
            <input
              v-model="brandForm.name.en"
              type="text"
              class="modal-input"
              placeholder="e.g. Hylumen"
              @input="onBrandNameChange"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'اسم الماركة [العربية] *' : 'Brand Name [Arabic] *'
            }}</label>
            <input
              v-model="brandForm.name.ar"
              type="text"
              dir="rtl"
              class="modal-input text-right"
              placeholder="مثال: هيلومين"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{
              isAr ? 'الرابط الدائم (Slug) *' : 'Storefront URL Slug *'
            }}</label>
            <input
              v-model="brandForm.slug"
              type="text"
              class="modal-input font-mono"
              placeholder="hylumen"
            />
          </div>

          <div class="input-block">
            <label class="field-label">{{ isAr ? 'شعار الماركة' : 'Brand Logo' }}</label>
            <div v-if="brandLogoPreview" class="media-preview-row">
              <img
                :src="resolveMediaUrl(brandLogoPreview)"
                alt="Brand logo preview"
                class="media-preview-thumb"
              />
              <button type="button" class="btn-secondary btn-sm" @click="clearBrandLogo">
                {{ isAr ? 'مسح الشعار' : 'Remove' }}
              </button>
            </div>
            <div class="upload-trigger-row">
              <input
                ref="brandFileInput"
                type="file"
                accept="image/*"
                class="sr-file-input"
                @change="onBrandLogoSelected"
              />
              <button type="button" class="btn-upload-square" @click="brandFileInput?.click()">
                <span class="material-symbols-outlined icon-xs">upload</span>
                <span>{{ isAr ? 'رفع الشعار من الجهاز' : 'Upload Logo File' }}</span>
              </button>
              <span v-if="brandLogoFile" class="file-picked-name">{{ brandLogoFile.name }}</span>
            </div>
            <input
              v-model="brandForm.logoUrl"
              type="text"
              class="modal-input font-mono mt-1"
              :placeholder="
                isAr ? 'أو الصق رابط الشعار (URL)...' : 'Or paste logo URL (https://...)'
              "
              @input="onBrandLogoUrlInput"
            />
          </div>

          <label class="checkbox-label mt-2">
            <input v-model="brandForm.isPartner" type="checkbox" class="cb-input" />
            <span>{{ isAr ? 'عرض في الصفحة الرئيسية' : 'Show on Homepage' }}</span>
          </label>
        </div>

        <div class="modal-footer">
          <RouterLink
            v-if="isEditingBrand && brandForm.slug"
            :to="`/brands/${brandForm.slug}`"
            target="_blank"
            class="btn-secondary"
          >
            <span class="material-symbols-outlined icon-xs">open_in_new</span>
            <span>{{ isAr ? 'عرض في المتجر' : 'View in Store' }}</span>
          </RouterLink>
          <button class="btn-secondary" @click="closeBrandModal">
            {{ isAr ? 'إلغاء' : 'Cancel' }}
          </button>
          <button class="btn-primary" :disabled="isSavingBrand" @click="saveBrand">
            {{
              isSavingBrand
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ الماركة'
                  : 'Save Brand'
            }}
          </button>
        </div>
      </div>
    </div>

    <!-- Attribute Definition Modal -->
    <div v-if="isAttrModalOpen" class="modal-backdrop" @click.self="closeAttrModal">
      <div class="modal-card modal-card--wide">
        <div class="modal-header">
          <div class="modal-title-wrap">
            <h2 class="modal-title">
              {{
                isAr
                  ? isEditingAttr
                    ? 'تعديل الخاصية'
                    : 'إضافة خاصية جديدة'
                  : isEditingAttr
                    ? 'Edit Specification Attribute'
                    : 'Add Specification Attribute'
              }}
            </h2>
          </div>
          <button class="close-btn" @click="closeAttrModal">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>

        <div class="modal-body modal-body--scroll">
          <div v-if="attrFormError" class="attr-error-banner" data-testid="attr-error-banner">
            {{ attrFormError }}
          </div>

          <div class="attr-two-col">
            <div class="input-block">
              <label class="field-label">{{
                isAr ? 'الاسم [الإنجليزية] *' : 'Label [English] *'
              }}</label>
              <input
                v-model="attrForm.label.en"
                type="text"
                class="modal-input"
                :class="{ 'input-error': attrFieldErrors.labelEn }"
                placeholder="e.g. Beam Angle"
                @input="attrFieldErrors.labelEn = false"
              />
            </div>
            <div class="input-block">
              <label class="field-label">{{
                isAr ? 'الاسم [العربية] *' : 'Label [Arabic] *'
              }}</label>
              <input
                v-model="attrForm.label.ar"
                type="text"
                dir="rtl"
                class="modal-input text-right"
                :class="{ 'input-error': attrFieldErrors.labelAr }"
                placeholder="زاوية الانتشار"
                @input="attrFieldErrors.labelAr = false"
              />
            </div>
          </div>

          <div class="attr-two-col">
            <div class="input-block">
              <label class="field-label">{{
                isAr ? 'المعرّف البرمجي (اختياري)' : 'Attribute Code (Optional)'
              }}</label>
              <input
                v-model="attrForm.code"
                type="text"
                class="modal-input font-mono"
                :disabled="isEditingAttr"
                :placeholder="isAr ? 'يُولَّد تلقائياً عند الحفظ' : 'Auto-generated on save'"
              />
              <span v-if="!isEditingAttr" class="attr-field-hint">
                {{
                  isAr
                    ? 'اتركه فارغاً ليتم توليد معرف فريد تلقائياً.'
                    : 'Leave blank to generate a unique code automatically.'
                }}
              </span>
            </div>
            <div class="input-block attr-axis-wrap">
              <label class="field-label">{{
                isAr ? 'خيارات متعددة في المنتج' : 'Product Options'
              }}</label>
              <label class="checkbox-label">
                <input v-model="attrForm.variantAxis" type="checkbox" class="cb-input" />
                <span>{{
                  isAr
                    ? 'يمتلك المنتج أكثر من خيار لهذا الحقل (يظهر كعمود في جدول الخيارات مثل اللون أو درجة اللون)'
                    : 'Has multiple options per product (adds a selectable column in Variants, like Finish or CCT)'
                }}</span>
              </label>
            </div>
          </div>

          <div class="attr-two-col">
            <div class="input-block">
              <label class="field-label">{{ isAr ? 'نوع القيمة' : 'Value Type' }}</label>
              <AdminSelect
                :model-value="attrForm.type"
                :options="[
                  {
                    value: 'enum',
                    label: isAr ? 'قائمة خيارات (قيمة واحدة)' : 'Single Option List (Enum)',
                  },
                  {
                    value: 'multi_enum',
                    label: isAr ? 'اختيارات متعددة (Multi-Value)' : 'Multi-Value List',
                  },
                  {
                    value: 'number',
                    label: isAr ? 'قيمة رقمية (Numeric)' : 'Numeric (W / lm / mm)',
                  },
                  {
                    value: 'boolean',
                    label: isAr ? 'نعم / لا (Boolean)' : 'Yes / No (Boolean)',
                  },
                ]"
                @update:model-value="setAttrType"
              />
            </div>
            <div class="input-block">
              <label class="field-label">{{
                isAr ? 'طريقة العرض في الفلتر' : 'Filter Widget'
              }}</label>
              <AdminSelect
                :model-value="attrForm.widget"
                :options="allowedWidgetOptions"
                @update:model-value="setAttrWidget"
              />
            </div>
          </div>

          <div v-if="showAttrUnitFields" class="attr-two-col">
            <div class="input-block">
              <label class="field-label">{{ isAr ? 'وحدة القياس [EN]' : 'Unit [English]' }}</label>
              <input
                v-model="attrForm.unit.en"
                type="text"
                class="modal-input"
                placeholder="W, lm, mm, °"
              />
            </div>
            <div class="input-block">
              <label class="field-label">{{ isAr ? 'وحدة القياس [AR]' : 'Unit [Arabic]' }}</label>
              <input
                v-model="attrForm.unit.ar"
                type="text"
                dir="rtl"
                class="modal-input text-right"
                placeholder="واط، لومن، مم، °"
              />
            </div>
          </div>

          <!-- Ordered Options List -->
          <div v-if="showAttrOptionsBox" class="attr-options-box">
            <div class="attr-options-head">
              <span class="field-label">{{
                isAr ? 'الخيارات المحددة والترتيب' : 'Allowed Options & Order'
              }}</span>
              <div class="attr-options-controls">
                <label v-if="attrForm.type !== 'number'" class="attr-keys-toggle">
                  <input v-model="showOptionKeys" type="checkbox" class="cb-input" />
                  <span>{{ isAr ? 'إظهار المعرّفات (متقدم)' : 'Custom Keys' }}</span>
                </label>
                <button type="button" class="btn-secondary" @click="addAttrOption">
                  {{ isAr ? '+ إضافة خيار' : '+ Add Option' }}
                </button>
              </div>
            </div>

            <div
              v-if="attrForm.options.length > 0"
              class="attr-opt-headers"
              :class="{
                'has-swatch': attrForm.widget === 'swatch',
                'no-value': !showAttrValueCol,
              }"
            >
              <span v-if="showAttrValueCol">{{ isAr ? 'القيمة' : 'Value' }}</span>
              <span>{{ isAr ? 'الاسم [EN]' : 'Label [EN]' }}</span>
              <span>{{ isAr ? 'الاسم [AR]' : 'Label [AR]' }}</span>
              <span v-if="attrForm.widget === 'swatch'">{{ isAr ? 'اللون' : 'Color' }}</span>
              <span>{{ isAr ? 'ترتيب' : 'Order' }}</span>
              <span></span>
            </div>

            <div
              v-for="(opt, idx) in attrForm.options"
              :key="idx"
              class="attr-opt-row"
              :class="{
                'has-swatch': attrForm.widget === 'swatch',
                'no-value': !showAttrValueCol,
              }"
            >
              <input
                v-if="showAttrValueCol"
                v-model="opt.value"
                :type="attrForm.type === 'number' ? 'number' : 'text'"
                :step="attrForm.type === 'number' ? 'any' : undefined"
                class="modal-input font-mono"
                :placeholder="attrForm.type === 'number' ? 'e.g. 24' : 'Auto key'"
                @input="onNumericOptionValueInput(opt)"
              />
              <input
                v-model="opt.label.en"
                type="text"
                class="modal-input"
                placeholder="EN Label"
              />
              <input
                v-model="opt.label.ar"
                type="text"
                dir="rtl"
                class="modal-input text-right"
                placeholder="AR Label"
              />
              <div v-if="attrForm.widget === 'swatch'" class="attr-color-wrap">
                <input
                  type="color"
                  class="attr-color-picker"
                  :value="opt.colorHex || '#121110'"
                  @input="onSwatchColorPick(opt, $event)"
                />
                <input
                  v-model="opt.colorHex"
                  type="text"
                  class="modal-input font-mono attr-color-hex"
                  placeholder="#121110"
                />
              </div>
              <input
                v-model.number="opt.order"
                type="number"
                class="modal-input attr-order-inp"
                placeholder="#"
              />
              <button type="button" class="btn-del" @click="removeAttrOption(idx)">✕</button>
            </div>
          </div>

          <div
            v-else-if="attrForm.type === 'number' && attrForm.widget === 'range'"
            class="attr-info-note"
          >
            {{
              isAr
                ? 'فلاتر النطاق الرقمي تحسب الحد الأدنى والأقصى تلقائياً من أرقام المنتجات.'
                : 'Numeric range filters automatically compute Min and Max bounds from product values.'
            }}
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" @click="closeAttrModal">
            {{ isAr ? 'إلغاء' : 'Cancel' }}
          </button>
          <button class="btn-primary" :disabled="isSavingAttr" @click="saveAttribute">
            {{
              isSavingAttr
                ? isAr
                  ? 'جاري الحفظ...'
                  : 'Saving...'
                : isAr
                  ? 'حفظ الخاصية'
                  : 'Save Attribute'
            }}
          </button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
.categories-page {
  padding: 32px;
  max-width: 1440px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Title Bar */
.dash-title-bar {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 24px;
  border-bottom: 1px solid #e5e0dc;
}

@media (min-width: 768px) {
  .dash-title-bar {
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
  }
}

.title-details {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.subtitle-badge {
  display: flex;
  align-items: center;
  gap: 8px;
}

.gold-dot {
  width: 8px;
  height: 8px;
  background-color: var(--color-accent, #c5a880);
}

.subtitle-text {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
}

.dash-title {
  font-size: 26px;
  font-weight: 600;
  color: #111111;
  letter-spacing: -0.5px;
}

.dash-desc {
  font-size: 13px;
  color: #666666;
  max-width: 700px;
}

.btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background-color: var(--color-accent, #c5a880);
  color: #111111;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  border: none;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-primary:hover {
  background-color: #b59870;
}

.btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  background-color: #ffffff;
  color: #111111;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-secondary:hover {
  border-color: #111111;
  background-color: #f6f3f2;
}

/* Tabs */
.tab-bar {
  display: flex;
  align-items: center;
  gap: 24px;
  border-bottom: 1px solid #e5e0dc;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-bottom: 12px;
  border: none;
  background: transparent;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #777777;
  cursor: pointer;
  border-bottom: 2px solid transparent;
  transition: all 0.2s ease;
  border-radius: 0;
}

.tab-btn.active {
  color: #111111;
  border-bottom-color: var(--color-accent, #c5a880);
}

/* Tables */
.table-frame {
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.tax-table {
  width: 100%;
  border-collapse: collapse;
  text-align: start;
  font-size: 12px;
}

.tax-table thead {
  background-color: #f6f3f2;
  border-bottom: 1px solid #e5e0dc;
}

.tax-table th {
  padding: 12px 16px;
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: #777777;
  font-weight: 600;
}

.tax-table td {
  padding: 14px 16px;
  border-bottom: 1px solid #e5e0dc;
  vertical-align: middle;
}

.row-dept {
  background-color: #fcf9f8;
}

.row-cat {
  background-color: #ffffff;
}

.is-clickable {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.is-clickable:hover {
  background-color: #f6f3f2;
}

.row-sub {
  background-color: #faf8f7;
}

.cat-name-cell {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tax-table td.cell-indent-1 {
  padding-inline-start: 38px;
}

.tax-table td.cell-indent-2 {
  padding-inline-start: 62px;
}

.attr-label-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.ar-name {
  font-size: 11px;
  color: #888888;
}

.text-gold {
  color: var(--color-accent, #c5a880);
}
.text-main {
  color: #111111;
}

.badge-tier {
  display: inline-block;
  padding: 2px 8px;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-radius: 0;
}

.badge-dept {
  background-color: #111111;
  color: #ffffff;
}

.badge-cat {
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  color: #555555;
}

.badge-sub {
  background-color: #ffffff;
  border: 1px dashed #e5e0dc;
  color: #777777;
}

.badge-status {
  display: inline-block;
  padding: 2px 6px;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
  border-radius: 0;
}

.badge-emerald {
  background-color: #f0fdf4;
  border: 1px solid #bbf7d0;
  color: #166534;
}

.badge-gray {
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  color: #777777;
}

.action-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

.btn-table-action {
  padding: 4px 10px;
  background-color: #f6f3f2;
  border: 1px solid #e5e0dc;
  font-size: 11px;
  cursor: pointer;
  border-radius: 0;
  transition: all 0.2s ease;
}

.btn-table-action:hover {
  background-color: #ffffff;
  border-color: #111111;
}

.btn-table-gold {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  padding: 4px 8px;
  background-color: var(--color-accent, #c5a880);
  border: 1px solid var(--color-accent, #c5a880);
  color: #111111;
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  border-radius: 0;
}

.btn-del {
  background: transparent;
  border: none;
  color: #888888;
  cursor: pointer;
  padding: 4px;
}

.btn-del:hover {
  color: #991b1b;
}

/* Brand Row */
.brand-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-logo-img {
  width: 36px;
  height: 36px;
  object-fit: contain;
  border: 1px solid #e5e0dc;
  padding: 2px;
  background-color: #ffffff;
}

.brand-logo-fallback {
  width: 36px;
  height: 36px;
  border: 1px solid var(--color-accent, #c5a880);
  color: var(--color-accent, #c5a880);
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 12px;
}

.brand-meta {
  display: flex;
  flex-direction: column;
}

/* Side Drawer (Category) */
.drawer-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 100;
  display: flex;
  justify-content: flex-end;
}

.drawer-card {
  width: 100%;
  max-width: 480px;
  height: 100%;
  background-color: #ffffff;
  border-left: 1px solid #e5e0dc;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.drawer-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.drawer-eyebrow {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--color-accent, #c5a880);
  font-weight: 700;
}

.drawer-title {
  font-size: 18px;
  font-weight: 600;
  color: #111111;
  margin-top: 2px;
}

.drawer-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1;
  overflow-y: auto;
}

.drawer-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f6f3f2;
}

/* Brand Modal */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.6);
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.modal-card {
  width: 100%;
  max-width: 520px;
  background-color: #ffffff;
  border: 1px solid #e5e0dc;
  border-radius: 0;
  box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
  display: flex;
  flex-direction: column;
}

.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e0dc;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.modal-eyebrow {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1.5px;
  color: var(--color-accent, #c5a880);
  font-weight: 700;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #111111;
  margin-top: 2px;
}

.modal-body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e0dc;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  background-color: #f6f3f2;
}

/* Shared Input styles */
.input-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.field-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: #111111;
}

.text-input,
.modal-input,
.select-input {
  height: 40px;
  padding: 0 12px;
  border: 1px solid #e5e0dc;
  background-color: #ffffff;
  font-size: 12px;
  color: #111111;
  border-radius: 0;
}

.text-input:focus,
.modal-input:focus,
.select-input:focus {
  outline: none;
  border-color: var(--color-accent, #c5a880);
}

.text-right {
  text-align: right;
}

.close-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  color: #777777;
  padding: 4px;
}

.close-btn:hover {
  color: #111111;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #111111;
  cursor: pointer;
}

.cb-input {
  border-radius: 0;
  accent-color: var(--color-accent, #c5a880);
}

.icon-sm {
  font-size: 16px;
}
.icon-xs {
  font-size: 14px;
}
.text-right {
  text-align: right;
}

.attr-header-actions {
  display: flex;
  gap: 10px;
}

.template-assign-box {
  border-top: 1px solid #e5e0dc;
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.template-inherit-note {
  font-size: 11px;
  color: #7f766a;
  font-family: monospace;
  margin: 0;
}

.template-checks-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.modal-card--wide {
  max-width: 720px;
}

.modal-body--scroll {
  max-height: 70vh;
  overflow-y: auto;
}

.attr-two-col {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.attr-options-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid #e5e0dc;
  padding-top: 12px;
}

.attr-options-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.attr-options-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.attr-keys-toggle {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: #6b635b;
  cursor: pointer;
}

.attr-opt-row,
.attr-opt-headers {
  display: grid;
  grid-template-columns: minmax(90px, 1fr) minmax(90px, 1fr) minmax(90px, 1fr) 64px 28px;
  gap: 8px;
  align-items: center;
}

.attr-opt-row.no-value,
.attr-opt-headers.no-value {
  grid-template-columns: minmax(110px, 1fr) minmax(110px, 1fr) 64px 28px;
}

.attr-opt-row.has-swatch,
.attr-opt-headers.has-swatch {
  grid-template-columns: minmax(90px, 1fr) minmax(90px, 1fr) minmax(90px, 1fr) 124px 64px 28px;
}

.attr-opt-row.no-value.has-swatch,
.attr-opt-headers.no-value.has-swatch {
  grid-template-columns: minmax(110px, 1fr) minmax(110px, 1fr) 124px 64px 28px;
}

.attr-opt-headers {
  font-size: 11px;
  font-weight: 600;
  color: #6b635b;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  padding-top: 4px;
}

.attr-opt-row .modal-input {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
}

.attr-color-wrap {
  display: flex;
  align-items: center;
  gap: 4px;
  width: 124px;
}

.attr-color-picker {
  width: 32px;
  height: 32px;
  padding: 2px;
  border: 1px solid #d5cec6;
  border-radius: 0;
  background: #ffffff;
  cursor: pointer;
  flex-shrink: 0;
}

.attr-color-hex {
  flex: 1;
  min-width: 0;
}

.attr-order-inp {
  width: 100%;
  min-width: 0;
}

.attr-error-banner {
  background: #fdf6f6;
  border: 1px solid #d9a3a3;
  color: #9e2a2b;
  padding: 10px 12px;
  font-size: 13px;
}

.input-error {
  border-color: #9e2a2b !important;
  background: #fff9f9;
}

.attr-field-hint {
  font-size: 11px;
  color: #7c736b;
  line-height: 1.4;
}

.attr-axis-wrap {
  justify-content: flex-end;
}

.attr-info-note {
  padding: 10px 12px;
  background: #f9f7f5;
  border: 1px solid #e5e0dc;
  font-size: 12px;
  color: #5c544d;
}

.template-check-item {
  justify-content: flex-start;
}

.badge-inherited {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  background: #f5f2ed;
  border: 1px solid #d5cec6;
  color: #5c544d;
  text-transform: uppercase;
}

.badge-excluded {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  background: #fdf6f6;
  border: 1px solid #e6c5c5;
  color: #9e2a2b;
  text-transform: uppercase;
}

.media-preview-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 4px;
}

.media-preview-thumb {
  width: 56px;
  height: 56px;
  object-fit: contain;
  border: 1px solid #e5e0dc;
  background: #f9f7f5;
  padding: 4px;
}

.upload-trigger-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.sr-file-input {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.btn-upload-square {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  background-color: #ffffff;
  color: #121110;
  border: 1px solid #121110;
  border-radius: 0;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-upload-square:hover {
  background-color: #f5f2ed;
}

.file-picked-name {
  font-family: monospace;
  font-size: 11px;
  color: #2f5e2e;
  background: #f4f7f2;
  border: 1px solid #b4c9aa;
  padding: 4px 8px;
}
</style>
