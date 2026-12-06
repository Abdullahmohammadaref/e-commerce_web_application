<!--
  @component AddressMapPicker
  @description Interactive Leaflet + OpenStreetMap picker locked to Kingdom of Saudi Arabia
  bounds with 0px sharp UI styling, live pin sync, geolocation, and outside-KSA protection.
-->

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch } from 'vue'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useLocaleStore } from '@/stores/locale'

const props = defineProps<{
  modelValue: { lat: number; lng: number } | null | undefined
  disabled?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: { lat: number; lng: number }): void
  (e: 'pin-moved', value: { lat: number; lng: number }): void
  (e: 'outside-ksa'): void
}>()

const localeStore = useLocaleStore()
const mapContainer = ref<HTMLElement | null>(null)
const locating = ref(false)
const geoError = ref('')

let mapInstance: L.Map | null = null
let markerInstance: L.Marker | null = null

const KSA_DEFAULT: [number, number] = [24.7136, 46.6753]
const KSA_BOUNDS = L.latLngBounds([16.0, 34.4], [32.5, 55.7])

function isInsideKsaBounds(lat: number, lng: number): boolean {
  return lat >= 16.0 && lat <= 32.5 && lng >= 34.4 && lng <= 55.7
}

function createPinIcon(): L.DivIcon {
  return L.divIcon({
    className: 'kz-map-pin-wrapper',
    html: `<div style="width:24px;height:24px;background:#0a0a0a;border:2px solid #c5a059;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,0.3)"><div style="width:6px;height:6px;background:#c5a059"></div></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
  })
}

function movePinTo(lat: number, lng: number, emitEvents: boolean) {
  if (!isInsideKsaBounds(lat, lng)) {
    emit('outside-ksa')
    // Snap marker back to last valid coords or Riyadh center
    const fallback = props.modelValue || { lat: KSA_DEFAULT[0], lng: KSA_DEFAULT[1] }
    if (markerInstance && mapInstance) {
      markerInstance.setLatLng([fallback.lat, fallback.lng])
      mapInstance.panTo([fallback.lat, fallback.lng])
    }
    return
  }

  const coords = {
    lat: Math.round(lat * 1_000_000) / 1_000_000,
    lng: Math.round(lng * 1_000_000) / 1_000_000,
  }

  if (mapInstance) {
    if (!markerInstance) {
      markerInstance = L.marker([coords.lat, coords.lng], {
        draggable: !props.disabled,
        icon: createPinIcon(),
      }).addTo(mapInstance)

      markerInstance.on('dragend', () => {
        if (!markerInstance) return
        const pos = markerInstance.getLatLng()
        movePinTo(pos.lat, pos.lng, true)
      })
    } else {
      markerInstance.setLatLng([coords.lat, coords.lng])
    }
  }

  if (emitEvents) {
    emit('update:modelValue', coords)
    emit('pin-moved', coords)
  }
}

function handleLocateMe() {
  geoError.value = ''
  if (typeof navigator === 'undefined' || !navigator.geolocation) {
    geoError.value = localeStore.dict.checkout.mapOutsideKsaError
    return
  }
  locating.value = true
  navigator.geolocation.getCurrentPosition(
    (pos) => {
      locating.value = false
      const { latitude, longitude } = pos.coords
      if (!isInsideKsaBounds(latitude, longitude)) {
        geoError.value = localeStore.dict.checkout.mapOutsideKsaError
        emit('outside-ksa')
        return
      }
      if (mapInstance) {
        mapInstance.setView([latitude, longitude], 15)
      }
      movePinTo(latitude, longitude, true)
    },
    () => {
      locating.value = false
      geoError.value = localeStore.dict.checkout.mapHint
    },
    { enableHighAccuracy: true, timeout: 8000 },
  )
}

onMounted(() => {
  if (!mapContainer.value) return
  const initialLat = props.modelValue?.lat ?? KSA_DEFAULT[0]
  const initialLng = props.modelValue?.lng ?? KSA_DEFAULT[1]
  const initialZoom = props.modelValue ? 15 : 6

  mapInstance = L.map(mapContainer.value, {
    center: [initialLat, initialLng],
    zoom: initialZoom,
    minZoom: 5,
    maxZoom: 18,
    maxBounds: KSA_BOUNDS.pad(0.05),
    maxBoundsViscosity: 0.9,
  })

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap',
  }).addTo(mapInstance)

  if (props.modelValue) {
    movePinTo(props.modelValue.lat, props.modelValue.lng, false)
  }

  mapInstance.on('click', (e: L.LeafletMouseEvent) => {
    if (props.disabled) return
    movePinTo(e.latlng.lat, e.latlng.lng, true)
  })
})

watch(
  () => props.modelValue,
  (next) => {
    if (!next || !mapInstance) return
    if (!isInsideKsaBounds(next.lat, next.lng)) return
    const cur = markerInstance?.getLatLng()
    if (cur && Math.abs(cur.lat - next.lat) < 0.00001 && Math.abs(cur.lng - next.lng) < 0.00001) {
      return
    }
    movePinTo(next.lat, next.lng, false)
    mapInstance.setView([next.lat, next.lng], Math.max(mapInstance.getZoom(), 14))
  },
  { deep: true },
)

onUnmounted(() => {
  if (mapInstance) {
    mapInstance.remove()
    mapInstance = null
    markerInstance = null
  }
})
</script>

<template>
  <div class="map-picker-shell">
    <div class="map-toolbar">
      <span class="map-title">{{ localeStore.dict.checkout.mapSectionTitle }}</span>
      <button
        type="button"
        class="locate-btn"
        :disabled="locating || disabled"
        @click="handleLocateMe"
      >
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
        >
          <circle cx="12" cy="12" r="7" />
          <circle cx="12" cy="12" r="2" />
          <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </svg>
        <span>{{ locating ? '...' : localeStore.dict.checkout.mapLocateMe }}</span>
      </button>
    </div>

    <div ref="mapContainer" class="leaflet-canvas" />

    <p v-if="geoError" class="map-error">{{ geoError }}</p>
    <p v-else class="map-hint">{{ localeStore.dict.checkout.mapHint }}</p>
  </div>
</template>

<style scoped>
.map-picker-shell {
  border: 1px solid var(--kz-border, #e5e2dc);
  background: var(--kz-surface-white, #ffffff);
  padding: 0.75rem;
}

.map-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.65rem;
}

.map-title {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--kz-obsidian, #0a0a0a);
}

.locate-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.35rem 0.75rem;
  background: var(--kz-surface-stone, #f5f3ef);
  border: 1px solid var(--kz-border, #e5e2dc);
  border-radius: 0px !important;
  color: var(--kz-obsidian, #0a0a0a);
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
}

.locate-btn:hover:not(:disabled) {
  border-color: var(--kz-gold, #c5a059);
  background: var(--kz-surface-white, #ffffff);
}

.leaflet-canvas {
  width: 100%;
  height: 260px;
  border: 1px solid var(--kz-border, #e5e2dc);
  z-index: 1;
}

.leaflet-canvas :deep(.leaflet-bar),
.leaflet-canvas :deep(.leaflet-bar a),
.leaflet-canvas :deep(.leaflet-control) {
  border-radius: 0px !important;
}

.map-hint {
  margin: 0.55rem 0 0;
  font-size: 0.78rem;
  color: var(--kz-text-secondary, #555555);
}

.map-error {
  margin: 0.55rem 0 0;
  font-size: 0.78rem;
  font-weight: 600;
  color: #b91c1c;
}
</style>
