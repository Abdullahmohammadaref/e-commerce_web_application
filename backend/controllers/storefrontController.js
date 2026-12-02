/**
 * @file storefrontController.js
 * @description Controller for dynamic homepage settings, hero slide carousel, announcement bar,
 * partner brand strip, staff Draft/Publish workflow with private live preview, and manager store
 * operations (shipping, VAT, payment method toggles, ZATCA seller business info).
 */

import StorefrontSettings, {
  defaultShippingSettings,
  defaultTaxSettings,
  defaultPaymentSettings,
  defaultBusinessInfo
} from '../models/storefront_settings.model.js';
import { verifyJwtToken } from '../src/middlewares/authMiddleware.ts';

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

// Phase 05: checkout payment method toggles (managers); the card provider itself is an .env switch
function normalizePaymentSettings(input, fallback = defaultPaymentSettings) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultPaymentSettings;
  const source = input && typeof input === 'object' ? input : {};
  const pick = (key) =>
    source[key] !== undefined ? Boolean(source[key]) : Boolean(base[key] ?? defaultPaymentSettings[key]);
  return {
    cardEnabled: pick('cardEnabled'),
    applePayEnabled: pick('applePayEnabled'),
    payAtStoreEnabled: pick('payAtStoreEnabled')
  };
}

const VAT_NUMBER_PATTERN = /^3\d{13}3$/;
const CR_NUMBER_PATTERN = /^\d{10}$/;

function cleanBilingual(input, fallback, max) {
  const base = fallback && typeof fallback === 'object' ? fallback : { ar: '', en: '' };
  const source = input && typeof input === 'object' ? input : {};
  const read = (key) =>
    typeof source[key] === 'string' ? source[key].trim().slice(0, max) : String(base[key] ?? '');
  return { ar: read('ar'), en: read('en') };
}

// Phase 05: seller details printed on ZATCA simplified tax invoices
function normalizeBusinessInfo(input, fallback = defaultBusinessInfo) {
  const base = fallback && typeof fallback === 'object' ? fallback : defaultBusinessInfo;
  const source = input && typeof input === 'object' ? input : {};
  return {
    legalName: cleanBilingual(source.legalName, base.legalName, 160),
    vatNumber:
      typeof source.vatNumber === 'string'
        ? source.vatNumber.replace(/\s+/g, '')
        : String(base.vatNumber ?? ''),
    crNumber:
      typeof source.crNumber === 'string' ? source.crNumber.replace(/\s+/g, '') : String(base.crNumber ?? ''),
    address: cleanBilingual(source.address, base.address, 300)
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

    // If preview requested, check staff credentials
    if (isPreviewRequested) {
      const staffUser = extractStaffPayload(req);
      if (staffUser && settings.draft) {
        // Return draft configuration overlaid on top of active settings
        const draftConfig = settings.draft.toObject ? settings.draft.toObject() : settings.draft;
        return res.status(200).json({
          ...settings.toObject(),
          ...draftConfig,
          shippingSettings: normalizeShippingSettings(
            draftConfig.shippingSettings,
            settings.shippingSettings
          ),
          taxSettings: normalizeTaxSettings(draftConfig.taxSettings, settings.taxSettings),
          isPreview: true,
          previewUser: staffUser.email
        });
      }
    }

    // Return active settings (omit internal draft from public response)
    const active = settings.toObject();
    delete active.draft;
    active.shippingSettings = normalizeShippingSettings(active.shippingSettings);
    active.taxSettings = normalizeTaxSettings(active.taxSettings);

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
      settings.paymentSettings = normalizePaymentSettings(
        body.paymentSettings,
        settings.paymentSettings?.toObject ? settings.paymentSettings.toObject() : settings.paymentSettings
      );
    }

    if (body.businessInfo && typeof body.businessInfo === 'object') {
      const nextInfo = normalizeBusinessInfo(
        body.businessInfo,
        settings.businessInfo?.toObject ? settings.businessInfo.toObject() : settings.businessInfo
      );
      if (nextInfo.vatNumber && !VAT_NUMBER_PATTERN.test(nextInfo.vatNumber)) {
        return res.status(400).json({ message: 'VAT number must be 15 digits starting and ending with 3' });
      }
      if (nextInfo.crNumber && !CR_NUMBER_PATTERN.test(nextInfo.crNumber)) {
        return res.status(400).json({ message: 'Commercial registration number must be 10 digits' });
      }
      settings.businessInfo = nextInfo;
    }

    if (settings.draft) {
      settings.draft.showMultiWarehouseStock = settings.showMultiWarehouseStock;
      settings.draft.shippingSettings = normalizeShippingSettings(settings.shippingSettings);
      settings.draft.taxSettings = normalizeTaxSettings(settings.taxSettings);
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
      businessInfo: normalizeBusinessInfo(settings.businessInfo)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
