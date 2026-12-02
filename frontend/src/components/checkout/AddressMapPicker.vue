<!--
  @component AddressMapPicker
  @description Optional delivery map pin for checkout: Leaflet + OpenStreetMap tiles (attribution shown),
  "Use my location" via navigator.geolocation, tap to drop and drag to adjust a square pin. v-model is
  the `{ lat, lng }` saved on the order for the courier.
-->

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import * as L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useLocaleStore } from '@/stores/locale'
import type { GeoPoint } from '@/types/order'

const props = defineProps<{
  modelValue: GeoPoint | null
}>()

const emit = defineEmits<{
  (event: 'update:modelValue', value: GeoPoint | null): void
  (event: 'pin', value: GeoPoint): void
}>()

const localeStore = useLocaleStore()
const t = localeStore.t

const RIYADH: L.LatLngTuple = [24.7136, 46.6753]
const mapEl = ref<HTMLElement | null>(null)
const map = shallowRef<L.Map | null>(null)
const marker = shallowRef<L.Marker | null>(null)
const status = ref<'idle' | 'locating' | 'saved' | 'denied'>('idle')

const pinIcon = L.divIcon({
  className: 'kz-map-pin',
  html: '<span class="kz-map-pin-dot"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 22],
})

function round6(value: number): number {
  return Math.round(value * 1e6) / 1e6
}

function setPin(point: GeoPoint, pan = true): void {
  const instance = map.value
  if (!instance) return
  const latLng: L.LatLngTuple = [point.lat, point.lng]
  if (marker.value) {
    marker.value.setLatLng(latLng)
  } else {
    const created = L.marker(latLng, { draggable: true, icon: pinIcon, keyboard: true })
    created.on('dragend', () => {
      const pos = created.getLatLng()
      commit({ lat: round6(pos.lat), lng: round6(pos.lng) })
    })
    created.addTo(instance)
    marker.value = created
  }
  if (pan) instance.setView(latLng, Math.max(instance.getZoom(), 16))
}

function commit(point: GeoPoint): void {
  status.value = 'saved'
  emit('update:modelValue', point)
  emit('pin', point)
}

function useMyLocation(): void {
  if (!('geolocation' in navigator)) {
    status.value = 'denied'
    return
  }
  status.value = 'locating'
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const point = { lat: round6(pos.coords.latitude), lng: round6(pos.coords.longitude) }
      setPin(point)
      commit(point)
    },
    () => {
      status.value = 'denied'
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 },
  )
}

function removePin(): void {
  if (marker.value && map.value) {
    map.value.removeLayer(marker.value)
  }
  marker.value = null
  status.value = 'idle'
  emit('update:modelValue', null)
}

onMounted(() => {
  if (!mapEl.value) return
  const start = props.modelValue
  const instance = L.map(mapEl.value, {
    center: start ? [start.lat, start.lng] : RIYADH,
    zoom: start ? 16 : 11,
    scrollWheelZoom: false,
  })
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(instance)
  instance.on('click', (event: L.LeafletMouseEvent) => {
    const point = { lat: round6(event.latlng.lat), lng: round6(event.latlng.lng) }
    setPin(point, false)
    commit(point)
  })
  map.value = instance
  if (start) {
    setPin(start, false)
    status.value = 'saved'
  }
})

watch(
  () => props.modelValue,
  (next) => {
    if (next && (!marker.value || !marker.value.getLatLng().equals([next.lat, next.lng]))) {
      setPin(next)
    }
  },
)

onBeforeUnmount(() => {
  map.value?.remove()
  map.value = null
  marker.value = null
})
</script>

<template>
  <div class="map-picker">
    <div class="map-toolbar">
      <span class="map-title">{{ t('checkout.mapTitle') }} ({{ t('checkout.optional') }})</span>
      <div class="map-actions">
        <button
          type="button"
          class="map-btn"
          :disabled="status === 'locating'"
          @click="useMyLocation"
        >
          <span class="material-symbols-outlined" aria-hidden="true">my_location</span>
          {{ status === 'locating' ? t('checkout.locating') : t('checkout.useMyLocation') }}
        </button>
        <button v-if="modelValue" type="button" class="map-btn ghost" @click="removePin">
          {{ t('checkout.removePin') }}
        </button>
      </div>
    </div>
    <div
      ref="mapEl"
      class="map-canvas"
      role="application"
      :aria-label="t('checkout.mapTitle')"
    ></div>
    <p class="map-hint" :class="{ warn: status === 'denied' }">
      {{
        status === 'saved'
          ? t('checkout.locationSaved')
          : status === 'denied'
            ? t('checkout.locationDenied')
            : t('checkout.mapHint')
      }}
    </p>
  </div>
</template>

<style scoped>
.map-picker {
  border: 1px solid var(--kz-border);
  background: var(--kz-surface-white);
}

.map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.7rem 0.85rem;
  border-bottom: 1px solid var(--kz-border);
  flex-wrap: wrap;
}

.map-title {
  font-size: 0.85rem;
  font-weight: 600;
}

.map-actions {
  display: flex;
  gap: 0.5rem;
}

.map-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.75rem;
  border: 1px solid var(--kz-obsidian);
  background: var(--kz-obsidian);
  color: var(--kz-surface-white);
  font-size: 0.8rem;
  font-weight: 600;
}

.map-btn.ghost {
  background: transparent;
  color: var(--kz-obsidian);
}

.map-btn:disabled {
  opacity: 0.6;
  cursor: progress;
}

.map-canvas {
  height: 260px;
  width: 100%;
  z-index: 0;
}

.map-hint {
  padding: 0.55rem 0.85rem;
  font-size: 0.78rem;
  color: var(--kz-text-muted);
}

.map-hint.warn {
  color: #b26a00;
}

:deep(.kz-map-pin) {
  background: transparent;
  border: none;
}

:deep(.kz-map-pin-dot) {
  display: block;
  width: 22px;
  height: 22px;
  background: var(--kz-obsidian);
  border: 3px solid var(--kz-gold);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
}
</style>
