<script setup lang="ts">
import { useLocaleStore } from '@/stores/locale'

const localeStore = useLocaleStore()
</script>

<template>
  <aside
    class="announcement-bar"
    role="region"
    :aria-label="localeStore.dict.announcement.regionAria"
    :dir="localeStore.isRtl ? 'rtl' : 'ltr'"
  >
    <div class="announcement-inner">
      <div class="announcement-item announcement-primary">
        <svg
          class="announcement-icon"
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
        <span class="announcement-text">{{ localeStore.dict.announcement.freeShipping }}</span>
      </div>

      <div class="announcement-item announcement-vat">
        <span class="vat-badge">ZATCA</span>
        <span class="announcement-text">{{ localeStore.dict.announcement.vatNotice }}</span>
      </div>

      <div class="announcement-item announcement-care">
        <a
          href="https://wa.me/966500000000"
          target="_blank"
          rel="noopener noreferrer"
          class="whatsapp-link"
          :title="localeStore.dict.announcement.whatsappCare"
          :aria-label="localeStore.dict.announcement.whatsappCare"
        >
          <svg
            class="announcement-icon whatsapp-svg"
            viewBox="0 0 24 24"
            width="14"
            height="14"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91C2.13 13.66 2.59 15.36 3.45 16.86L2.05 22L7.3 20.62C8.75 21.41 10.38 21.83 12.04 21.83C17.5 21.83 21.95 17.38 21.95 11.92C21.95 9.27 20.92 6.78 19.05 4.91C17.18 3.03 14.69 2 12.04 2M12.05 3.67C14.25 3.67 16.31 4.53 17.87 6.09C19.42 7.65 20.28 9.72 20.28 11.92C20.28 16.46 16.58 20.15 12.04 20.15C10.56 20.15 9.11 19.76 7.85 19L7.55 18.83L4.43 19.65L5.26 16.61L5.06 16.29C4.24 14.99 3.81 13.47 3.81 11.91C3.81 7.37 7.5 3.67 12.05 3.67M9.53 7.35C9.36 7.35 9.09 7.41 8.86 7.66C8.63 7.91 7.99 8.51 7.99 9.73C7.99 10.95 8.88 12.13 9 12.3C9.12 12.47 10.74 15.09 13.3 16.09C15.43 16.92 15.87 16.76 16.32 16.71C16.77 16.67 17.78 16.12 17.98 15.54C18.18 14.97 18.18 14.48 18.12 14.38C18.06 14.28 17.91 14.22 17.68 14.11C17.45 14 16.32 13.44 16.11 13.36C15.9 13.28 15.75 13.24 15.6 13.47C15.45 13.7 15.02 14.22 14.89 14.37C14.76 14.52 14.63 14.54 14.4 14.43C14.17 14.31 13.43 14.07 12.55 13.29C11.87 12.68 11.41 11.93 11.28 11.7C11.15 11.47 11.27 11.35 11.38 11.24C11.49 11.13 11.62 10.96 11.74 10.82C11.86 10.68 11.9 10.57 11.98 10.42C12.06 10.27 12.02 10.14 11.96 10.02C11.9 9.9 11.45 8.79 11.26 8.33C11.08 7.89 10.89 7.95 10.74 7.94C10.6 7.93 10.43 7.93 10.26 7.93C10.09 7.93 9.82 8 9.59 8.24C9.36 8.48 8.86 8.97 8.86 10.02C8.86 11.07 9.62 12.08 9.73 12.23C9.84 12.38 11.24 14.53 13.41 15.46C15.22 16.24 15.59 16.09 15.98 16.05C16.37 16.01 17.24 15.54 17.41 15.04C17.58 14.54 17.58 14.12 17.53 14.03C17.48 13.94 17.35 13.89 17.15 13.79"
            />
          </svg>
          <span>{{ localeStore.dict.announcement.whatsappCare }}</span>
        </a>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.announcement-bar {
  width: 100%;
  background-color: var(--kz-obsidian, #121110);
  color: var(--kz-canvas-bg, #fcfbf9);
  border-bottom: 1px solid rgba(197, 168, 128, 0.2);
  font-family: var(--kz-font-body, 'Tajawal', sans-serif);
  font-size: 0.75rem;
  line-height: 1.25rem;
  letter-spacing: 0.025em;
  position: relative;
  z-index: 50;
}

.announcement-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 0.45rem 1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.announcement-item {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
}

.announcement-primary {
  font-weight: 600;
  color: var(--kz-gold, #c5a880);
}

.announcement-icon {
  flex-shrink: 0;
  display: inline-block;
  vertical-align: middle;
}

.announcement-vat {
  color: rgba(252, 251, 249, 0.75);
}

.vat-badge {
  background-color: rgba(197, 168, 128, 0.15);
  color: var(--kz-gold, #c5a880);
  border: 1px solid rgba(197, 168, 128, 0.3);
  padding: 0.05rem 0.35rem;
  font-size: 0.65rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  border-radius: 0px !important;
}

.whatsapp-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--kz-canvas-bg, #fcfbf9);
  text-decoration: none;
  transition: color 0.2s ease-in-out;
  border-radius: 0px !important;
}

.whatsapp-link:hover {
  color: var(--kz-gold, #c5a880);
}

.whatsapp-svg {
  color: var(--kz-gold, #c5a880);
}

@media (max-width: 768px) {
  .announcement-inner {
    justify-content: center;
    text-align: center;
    padding: 0.4rem 0.75rem;
  }
  .announcement-vat {
    display: none;
  }
}
</style>
