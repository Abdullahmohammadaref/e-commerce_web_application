/**
 * @file storefrontController.js
 * @description Controller for dynamic homepage settings, hero slide carousel, announcement bar,
 * partner brand strip, and staff Draft/Publish workflow with private live preview.
 */

import StorefrontSettings, {
  defaultShippingSettings,
  defaultTaxSettings,
  defaultPaymentSettings,
  defaultBusinessInfo,
  defaultSupportContact
} from '../models/storefront_settings.model.js';
import { verifyJwtToken } from '../src/middlewares/authMiddleware.ts';

function normalizeBilingualObj(input, fallback = { ar: '', en: '' }) {
  const base = fallback && typeof fallback === 'object' ? fallback : { ar: '', en: '' };
  if (!input || typeof input !== 'object') {
    return {
      ar: typeof base.ar === 'string' ? base.ar : '',
      en: typeof base.en === 'string' ? base.en : ''
    };
  }
  return {
    ar: typeof input.ar === 'string' ? input.ar.trim() : typeof base.ar === 'string' ? base.ar : '',
    en: typeof input.en === 'string' ? input.en.trim() : typeof base.en === 'string' ? base.en : ''
  };
}

function normalizePaymentSettings(input, fallback = defaultPaymentSettings) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultPaymentSettings;
  const src = input && typeof input === 'object' ? input : {};
  const rawWindow =
    src.returnWindowDays !== undefined
      ? Number(src.returnWindowDays)
      : Number(base.returnWindowDays ?? 15);
  return {
    cardEnabled:
      src.cardEnabled !== undefined ? Boolean(src.cardEnabled) : Boolean(base.cardEnabled ?? true),
    applePayEnabled:
      src.applePayEnabled !== undefined
        ? Boolean(src.applePayEnabled)
        : Boolean(base.applePayEnabled ?? false),
    stcPayEnabled:
      src.stcPayEnabled !== undefined
        ? Boolean(src.stcPayEnabled)
        : Boolean(base.stcPayEnabled ?? false),
    payAtStoreEnabled:
      src.payAtStoreEnabled !== undefined
        ? Boolean(src.payAtStoreEnabled)
        : Boolean(base.payAtStoreEnabled ?? true),
    maintenance: {
      enabled:
        src.maintenance?.enabled !== undefined
          ? Boolean(src.maintenance.enabled)
          : Boolean(base.maintenance?.enabled ?? false),
      message: normalizeBilingualObj(src.maintenance?.message, base.maintenance?.message)
    },
    returnWindowDays:
      Number.isFinite(rawWindow) && rawWindow >= 1 && rawWindow <= 365 ? Math.round(rawWindow) : 15
  };
}

function normalizeBusinessInfo(input, fallback = defaultBusinessInfo) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultBusinessInfo;
  const src = input && typeof input === 'object' ? input : {};
  return {
    legalName: normalizeBilingualObj(src.legalName, base.legalName),
    vatNumber:
      typeof src.vatNumber === 'string'
        ? src.vatNumber.trim()
        : typeof base.vatNumber === 'string'
          ? base.vatNumber
          : '',
    crNumber:
      typeof src.crNumber === 'string'
        ? src.crNumber.trim()
        : typeof base.crNumber === 'string'
          ? base.crNumber
          : '',
    nationalAddressShortCode:
      typeof src.nationalAddressShortCode === 'string'
        ? src.nationalAddressShortCode.replace(/\s+/g, '').toUpperCase()
        : typeof base.nationalAddressShortCode === 'string'
          ? base.nationalAddressShortCode
          : '',
    addressLine: normalizeBilingualObj(src.addressLine, base.addressLine)
  };
}

function normalizeSupportContact(input, fallback = defaultSupportContact) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultSupportContact;
  const src = input && typeof input === 'object' ? input : {};
  return {
    phone:
      typeof src.phone === 'string'
        ? src.phone.trim()
        : typeof base.phone === 'string'
          ? base.phone
          : '',
    whatsapp:
      typeof src.whatsapp === 'string'
        ? src.whatsapp.trim()
        : typeof base.whatsapp === 'string'
          ? base.whatsapp
          : '',
    email:
      typeof src.email === 'string'
        ? src.email.trim().toLowerCase()
        : typeof base.email === 'string'
          ? base.email
          : '',
    workingHours: normalizeBilingualObj(src.workingHours, base.workingHours)
  };
}

function normalizeTaxSettings(input, fallback = defaultTaxSettings) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultTaxSettings;
  const fallbackRate =
    Number.isFinite(Number(base.taxRatePercent)) && Number(base.taxRatePercent) >= 0
      ? Number(base.taxRatePercent)
      : 15;
  if (!input || typeof input !== 'object') {
    return {
      taxRatePercent: fallbackRate,
      priceIncludesVat:
        base.priceIncludesVat !== undefined ? Boolean(base.priceIncludesVat) : true
    };
  }
  const nextRate =
    input.taxRatePercent !== undefined ? Number(input.taxRatePercent) : fallbackRate;
  return {
    taxRatePercent:
      Number.isFinite(nextRate) && nextRate >= 0 && nextRate <= 100 ? nextRate : fallbackRate,
    priceIncludesVat:
      input.priceIncludesVat !== undefined
        ? Boolean(input.priceIncludesVat)
        : Boolean(base.priceIncludesVat ?? true)
  };
}

function normalizeShippingSettings(input, fallback = defaultShippingSettings) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultShippingSettings;
  if (!input || typeof input !== 'object') {
    return {
      freeShippingEnabled:
        base.freeShippingEnabled !== undefined ? Boolean(base.freeShippingEnabled) : true,
      freeShippingThreshold:
        Number.isFinite(Number(base.freeShippingThreshold)) && Number(base.freeShippingThreshold) >= 0
          ? Number(base.freeShippingThreshold)
          : 500,
      flatShippingFee:
        Number.isFinite(Number(base.flatShippingFee)) && Number(base.flatShippingFee) >= 0
          ? Number(base.flatShippingFee)
          : 25
    };
  }
  const nextThreshold =
    input.freeShippingThreshold !== undefined
      ? Number(input.freeShippingThreshold)
      : Number(base.freeShippingThreshold ?? 500);
  const nextFee =
    input.flatShippingFee !== undefined
      ? Number(input.flatShippingFee)
      : Number(base.flatShippingFee ?? 25);

  return {
    freeShippingEnabled:
      input.freeShippingEnabled !== undefined
        ? Boolean(input.freeShippingEnabled)
        : Boolean(base.freeShippingEnabled ?? true),
    freeShippingThreshold: Number.isFinite(nextThreshold) && nextThreshold >= 0 ? nextThreshold : 500,
    flatShippingFee: Number.isFinite(nextFee) && nextFee >= 0 ? nextFee : 25
  };
}

/**
 * Helper to optionally detect staff identity from token without rejecting public shoppers
 */
function extractStaffPayload(req) {
  try {
    let token = null;
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7).trim();
    } else if (req.headers.cookie) {
      const match = /(?:^|;\s*)kz_token=([^;]*)/.exec(req.headers.cookie);
      if (match?.[1]) {
        token = decodeURIComponent(match[1]);
      }
    }

    if (token) {
      const decoded = verifyJwtToken(token);
      if (['employee', 'manager', 'admin'].includes(decoded.role)) {
        return decoded;
      }
    }
  } catch (_e) {}
  return null;
}

/**
 * GET /api/settings/storefront
 * Public storefront settings endpoint with staff preview mode support (?preview=true)
 */
export const getStorefrontSettings = async (req, res) => {
  try {
    const settings = await StorefrontSettings.getOrCreateSingleton();
    const isPreviewRequested = req.query.preview === 'true';
    const staffUser = extractStaffPayload(req);

    // If preview requested, check staff credentials
    if (isPreviewRequested && staffUser && settings.draft) {
      const draftConfig = settings.draft.toObject ? settings.draft.toObject() : settings.draft;
      return res.status(200).json({
        ...settings.toObject(),
        ...draftConfig,
        shippingSettings: normalizeShippingSettings(
          draftConfig.shippingSettings,
          settings.shippingSettings
        ),
        taxSettings: normalizeTaxSettings(draftConfig.taxSettings, settings.taxSettings),
        paymentSettings: normalizePaymentSettings(
          draftConfig.paymentSettings,
          settings.paymentSettings
        ),
        businessInfo: normalizeBusinessInfo(draftConfig.businessInfo, settings.businessInfo),
        supportContact: normalizeSupportContact(
          draftConfig.supportContact,
          settings.supportContact
        ),
        staffAlertEmail:
          typeof draftConfig.staffAlertEmail === 'string'
            ? draftConfig.staffAlertEmail
            : settings.staffAlertEmail || '',
        isPreview: true,
        previewUser: staffUser.email
      });
    }

    // Return active settings (omit internal draft and internal staffAlertEmail from public response)
    const active = settings.toObject();
    delete active.draft;
    if (!staffUser) {
      delete active.staffAlertEmail;
    } else {
      active.staffAlertEmail = active.staffAlertEmail || '';
    }
    active.shippingSettings = normalizeShippingSettings(active.shippingSettings);
    active.taxSettings = normalizeTaxSettings(active.taxSettings);
    active.paymentSettings = normalizePaymentSettings(active.paymentSettings);
    active.businessInfo = normalizeBusinessInfo(active.businessInfo);
    active.supportContact = normalizeSupportContact(active.supportContact);

    res.status(200).json({
      ...active,
      isPreview: false
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * GET /api/settings/storefront/draft (Staff Only)
 */
export const getDraftStorefrontSettings = async (_req, res) => {
  try {
    const settings = await StorefrontSettings.getOrCreateSingleton();
    const draftObj = settings.draft
      ? (settings.draft.toObject ? settings.draft.toObject() : settings.draft)
      : null;

    const draft = draftObj
      ? {
          ...draftObj,
          promoBar: draftObj.promoBar || settings.promoBar,
          categoryShelves:
            draftObj.categoryShelves && draftObj.categoryShelves.length > 0
              ? draftObj.categoryShelves
              : settings.categoryShelves,
          shippingSettings: normalizeShippingSettings(
            draftObj.shippingSettings,
            settings.shippingSettings
          ),
          taxSettings: normalizeTaxSettings(draftObj.taxSettings, settings.taxSettings)
        }
      : {
          heroSlides: settings.heroSlides,
          announcementBar: settings.announcementBar,
          promoBar: settings.promoBar,
          pinnedCategories: settings.pinnedCategories,
          partnerBrands: settings.partnerBrands,
          categoryShelves: settings.categoryShelves,
          showMultiWarehouseStock: settings.showMultiWarehouseStock,
          shippingSettings: normalizeShippingSettings(settings.shippingSettings),
          taxSettings: normalizeTaxSettings(settings.taxSettings)
        };

    res.status(200).json({
      active: {
        heroSlides: settings.heroSlides,
        announcementBar: settings.announcementBar,
        promoBar: settings.promoBar,
        pinnedCategories: settings.pinnedCategories,
        partnerBrands: settings.partnerBrands,
        categoryShelves: settings.categoryShelves,
        showMultiWarehouseStock: settings.showMultiWarehouseStock,
        shippingSettings: normalizeShippingSettings(settings.shippingSettings),
        taxSettings: normalizeTaxSettings(settings.taxSettings)
      },
      draft,
      publishedAt: settings.publishedAt,
      hasUnpublishedChanges: !!settings.draft
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PUT /api/settings/storefront/draft (Staff / Manager)
 * Saves uncommitted changes to the draft subdocument
 */
export const saveDraftStorefrontSettings = async (req, res) => {
  try {
    const settings = await StorefrontSettings.getOrCreateSingleton();
    const {
      heroSlides,
      announcementBar,
      promoBar,
      pinnedCategories,
      partnerBrands,
      categoryShelves,
      showMultiWarehouseStock,
      shippingSettings,
      taxSettings
    } = req.body;

    settings.draft = {
      heroSlides: heroSlides || settings.draft?.heroSlides || settings.heroSlides,
      announcementBar: announcementBar || settings.draft?.announcementBar || settings.announcementBar,
      promoBar: promoBar || settings.draft?.promoBar || settings.promoBar,
      pinnedCategories: pinnedCategories || settings.draft?.pinnedCategories || settings.pinnedCategories,
      partnerBrands: partnerBrands || settings.draft?.partnerBrands || settings.partnerBrands,
      categoryShelves: categoryShelves || settings.draft?.categoryShelves || settings.categoryShelves,
      showMultiWarehouseStock:
        showMultiWarehouseStock !== undefined
          ? showMultiWarehouseStock
          : settings.draft?.showMultiWarehouseStock ?? settings.showMultiWarehouseStock,
      shippingSettings: normalizeShippingSettings(
        shippingSettings,
        settings.draft?.shippingSettings || settings.shippingSettings
      ),
      taxSettings: normalizeTaxSettings(
        taxSettings,
        settings.draft?.taxSettings || settings.taxSettings
      )
    };

    if (req.user?._id) {
      settings.updatedBy = req.user._id;
    }

    await settings.save();

    res.status(200).json({
      message: 'Draft settings saved successfully',
      draft: settings.draft
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * POST /api/settings/storefront/publish (Manager Only)
 * Copies draft into active configuration, publishing it to all public shoppers
 */
export const publishStorefrontSettings = async (req, res) => {
  try {
    const settings = await StorefrontSettings.getOrCreateSingleton();

    // Source either from direct payload keys or existing draft subdocument
    const hasDirectConfig =
      req.body &&
      (req.body.heroSlides ||
        req.body.announcementBar ||
        req.body.promoBar ||
        req.body.categoryShelves ||
        req.body.pinnedCategories ||
        req.body.partnerBrands);
    const configToPublish = hasDirectConfig ? req.body : settings.draft;

    if (!configToPublish && !req.body.force) {
      return res.status(400).json({ message: 'No draft changes available to publish' });
    }

    if (configToPublish) {
      if (configToPublish.heroSlides) settings.heroSlides = configToPublish.heroSlides;
      if (configToPublish.announcementBar) settings.announcementBar = configToPublish.announcementBar;
      if (configToPublish.promoBar) settings.promoBar = configToPublish.promoBar;
      if (configToPublish.pinnedCategories) settings.pinnedCategories = configToPublish.pinnedCategories;
      if (configToPublish.partnerBrands) settings.partnerBrands = configToPublish.partnerBrands;
      if (configToPublish.categoryShelves) settings.categoryShelves = configToPublish.categoryShelves;
      if (configToPublish.showMultiWarehouseStock !== undefined) {
        settings.showMultiWarehouseStock = configToPublish.showMultiWarehouseStock;
      }
      if (configToPublish.shippingSettings !== undefined) {
        settings.shippingSettings = normalizeShippingSettings(
          configToPublish.shippingSettings,
          settings.shippingSettings
        );
      }
      if (configToPublish.taxSettings !== undefined) {
        settings.taxSettings = normalizeTaxSettings(
          configToPublish.taxSettings,
          settings.taxSettings
        );
      }
    }

    settings.draft = null;
    settings.publishedAt = new Date();
    if (req.user?._id) {
      settings.updatedBy = req.user._id;
    }

    await settings.save();

    res.status(200).json({
      message: 'Storefront settings published live to all customers successfully',
      settings
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * PUT /api/settings/storefront/operations (Manager Only)
 * Updates operational store flags immediately (warehouse stock breakdown & shipping rules),
 * mirroring them into any open draft so visual CMS publishes never overwrite live store rules.
 */
export const updateStoreOperationsSettings = async (req, res) => {
  try {
    const settings = await StorefrontSettings.getOrCreateSingleton();
    const body = req.body || {};

    if (body.shippingSettings && typeof body.shippingSettings === 'object') {
      const { freeShippingThreshold, flatShippingFee } = body.shippingSettings;
      if (
        freeShippingThreshold !== undefined &&
        (!Number.isFinite(Number(freeShippingThreshold)) || Number(freeShippingThreshold) < 0)
      ) {
        return res.status(400).json({ message: 'Free shipping threshold must be a non-negative number' });
      }
      if (
        flatShippingFee !== undefined &&
        (!Number.isFinite(Number(flatShippingFee)) || Number(flatShippingFee) < 0)
      ) {
        return res.status(400).json({ message: 'Standard delivery fee must be a non-negative number' });
      }
      settings.shippingSettings = normalizeShippingSettings(body.shippingSettings, settings.shippingSettings);
    }

    if (body.taxSettings && typeof body.taxSettings === 'object') {
      const { taxRatePercent } = body.taxSettings;
      if (
        taxRatePercent !== undefined &&
        (!Number.isFinite(Number(taxRatePercent)) || Number(taxRatePercent) < 0 || Number(taxRatePercent) > 100)
      ) {
        return res.status(400).json({ message: 'Tax rate percentage must be between 0 and 100' });
      }
      settings.taxSettings = normalizeTaxSettings(body.taxSettings, settings.taxSettings);
    }

    if (body.showMultiWarehouseStock !== undefined) {
      settings.showMultiWarehouseStock = Boolean(body.showMultiWarehouseStock);
    }

    if (body.paymentSettings && typeof body.paymentSettings === 'object') {
      const { returnWindowDays } = body.paymentSettings;
      if (
        returnWindowDays !== undefined &&
        (!Number.isFinite(Number(returnWindowDays)) ||
          Number(returnWindowDays) < 1 ||
          Number(returnWindowDays) > 365)
      ) {
        return res.status(400).json({ message: 'Return window days must be between 1 and 365' });
      }
      settings.paymentSettings = normalizePaymentSettings(
        body.paymentSettings,
        settings.paymentSettings
      );
    }

    if (body.businessInfo && typeof body.businessInfo === 'object') {
      settings.businessInfo = normalizeBusinessInfo(body.businessInfo, settings.businessInfo);
    }

    if (body.supportContact && typeof body.supportContact === 'object') {
      settings.supportContact = normalizeSupportContact(
        body.supportContact,
        settings.supportContact
      );
    }

    if (body.staffAlertEmail !== undefined) {
      settings.staffAlertEmail =
        typeof body.staffAlertEmail === 'string' ? body.staffAlertEmail.trim().toLowerCase() : '';
    }

    if (settings.draft) {
      settings.draft.showMultiWarehouseStock = settings.showMultiWarehouseStock;
      settings.draft.shippingSettings = normalizeShippingSettings(settings.shippingSettings);
      settings.draft.taxSettings = normalizeTaxSettings(settings.taxSettings);
      settings.draft.paymentSettings = normalizePaymentSettings(settings.paymentSettings);
      settings.draft.businessInfo = normalizeBusinessInfo(settings.businessInfo);
      settings.draft.supportContact = normalizeSupportContact(settings.supportContact);
      settings.draft.staffAlertEmail = settings.staffAlertEmail || '';
    }

    if (req.user?._id) {
      settings.updatedBy = req.user._id;
    }

    await settings.save();

    res.status(200).json({
      message: 'Store settings updated successfully',
      showMultiWarehouseStock: settings.showMultiWarehouseStock,
      shippingSettings: normalizeShippingSettings(settings.shippingSettings),
      taxSettings: normalizeTaxSettings(settings.taxSettings),
      paymentSettings: normalizePaymentSettings(settings.paymentSettings),
      businessInfo: normalizeBusinessInfo(settings.businessInfo),
      supportContact: normalizeSupportContact(settings.supportContact),
      staffAlertEmail: settings.staffAlertEmail || ''
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
