export interface LocaleDictionary {
  announcement: {
    regionAria: string
    freeShipping: string
    vatNotice: string
    whatsappCare: string
    contactNumber: string
  }
  nav: {
    home: string
    catalogue: string
    stores: string
    searchPlaceholder: string
    searchAria: string
    searchSubmit: string
    wishlist: string
    cart: string
    signIn: string
    account: string
    menu: string
    closeMenu: string
    switchLanguage: string
    switchLanguageEn: string
    switchLanguageAr: string
    categoriesAria: string
    currency: string
    flashSaleLabel: string
    flashSaleText: string
    flashSaleLink: string
  }
  drawer: {
    categoriesTitle: string
    indoor: string
    outdoor: string
    magnetic: string
    profiles: string
    stores: string
    support: string
    languageToggle: string
  }
  auth: {
    signInTab: string
    createAccountTab: string
    welcomeTitle: string
    welcomeSubtitle: string
    emailLabel: string
    emailPlaceholder: string
    nameLabel: string
    namePlaceholder: string
    nameArLabel: string
    nameArPlaceholder: string
    passwordLabel: string
    passwordPlaceholder: string
    confirmPasswordLabel: string
    phoneLabel: string
    phonePlaceholder: string
    signInButton: string
    createAccountButton: string
    continueAsGuest: string
    strengthLabel: string
    strengthWeak: string
    strengthMedium: string
    strengthStrong: string
    strengthVeryStrong: string
    reqMinLength: string
    reqUppercase: string
    reqNumber: string
    reqSymbol: string
    adminPortalTitle: string
    adminPortalNotice: string
    adminIdLabel: string
    adminPasswordLabel: string
    adminLoginButton: string
    returnToStore: string
  }
  catalog: {
    allFilters: string
    filterDrawerTitle: string
    opticalSpecs: string
    colorTemp: string
    glareRating: string
    beamAngle: string
    cutoutDiameter: string
    finish: string
    brands: string
    priceRange: string
    inStockOnly: string
    clearFilters: string
    applyFilters: string
    sortBy: string
    sortFeatured: string
    sortNewest: string
    sortPriceAsc: string
    sortPriceDesc: string
    sortLowGlare: string
    sortHighCri: string
    noProductsFound: string
    noProductsHint: string
    resultsCount: string
    searchTitle: string
    searchPlaceholder: string
    searchHint: string
    viewAllResults: string
    vatIncluded: string
    quickAdd: string
    inStock: string
    outOfStock: string
    availableUnits: string
    specSheetDownload: string
    previewBanner: string
    exitPreview: string
    publishChanges: string
    saveDraft: string
    categories: string
    productsTitle: string
    brandsTitle: string
    categoriesTitle: string
    specsSectionTitle: string
    selectCategoryForSpecsHint: string
    showMore: string
    showLess: string
    activeFiltersLabel: string
  }
  footer: {
    brandTagline: string
    brandBio: string
    address: string
    contactTitle: string
    contactPhone: string
    contactEmail: string
    contactHours: string
    contactDays: string
    contactTime: string
    moreAboutTitle: string
    aboutKarizma: string
    careers: string
    contactUs: string
    ourStores: string
    faq: string
    corporateLegalTitle: string
    refundPolicy: string
    privacyPolicy: string
    termsOfService: string
    shippingTerms: string
    vatCertificate: string
    crCertificate: string
    vatNumber: string
    crNumber: string
    splAddress: string
    customerCareTitle: string
    careStores: string
    careOrderTracking: string
    careWarranty: string
    careFaq: string
    careContact: string
    complianceTitle: string
    complianceMoc: string
    complianceReturns: string
    complianceCr: string
    paymentMethodsAria: string
    allRightsReserved: string
    mada: string
    applePay: string
    visa: string
    mastercard: string
  }
  pdp: {
    sku: string
    selectOptions: string
    inStockCount: string
    outOfStock: string
    warehouseAvailability: string
    branchStockCount: string
    branchOutOfStock: string
    addToCart: string
    saveToWishlist: string
    savedInWishlist: string
    downloadSpecSheet: string
    specsHeading: string
    relatedHeading: string
    viewAllCategory: string
    unavailableTitle: string
    unavailableDesc: string
    browseCategory: string
    browseBrand: string
    browseCatalogue: string
    vatIncludedRate: string
    installmentPrefix: string
    installmentSuffix: string
    freeShippingOver: string
    flatShippingNotice: string
    zoomHint: string
    closeZoom: string
    warrantyNote: string
    returnsNote: string
  }
  cart: {
    title: string
    drawerTitle: string
    itemsCount: string
    continueShopping: string
    clearCart: string
    shareCart: string
    moveToWishlist: string
    remove: string
    each: string
    vatIncluded: string
    orderSummary: string
    subtotalExclVat: string
    includedVat: string
    shippingLabel: string
    freeLabel: string
    freeShippingUnlocked: string
    addMoreForFreeShipping: string
    standardDeliveryNotice: string
    totalLabel: string
    allTaxesIncluded: string
    promoPlaceholder: string
    applyPromo: string
    proceedToCheckout: string
    viewFullCart: string
    emptyTitle: string
    emptyDesc: string
    exploreCatalogue: string
    recommendedTitle: string
    unavailableNotice: string
    outOfStockNotice: string
    clampedNotice: string
    secureCheckoutBadge: string
    warrantyBadge: string
    returnsBadge: string
    acceptedPayments: string
  }
  wishlist: {
    title: string
    drawerTitle: string
    shareWishlist: string
    addAllToCart: string
    moveToCart: string
    viewFullWishlist: string
    emptyTitle: string
    emptyDesc: string
    exploreCatalogue: string
    recommendedTitle: string
    inStock: string
    lowStock: string
    outOfStock: string
    unavailableNotice: string
  }
  share: {
    shareWishlistTitle: string
    shareCartTitle: string
    shareWishlistSubtitle: string
    shareCartSubtitle: string
    directLinkLabel: string
    copyLink: string
    copied: string
    quickChannels: string
    whatsappChannel: string
    emailChannel: string
    validityNotice: string
    close: string
    sharedWishlistHeader: string
    sharedCartHeader: string
    copyAllToCart: string
    addToMyCart: string
    availableItemsLabel: string
    unavailableItemNotice: string
    invalidShareTitle: string
    invalidShareDesc: string
    whatsappWishlistText: string
    whatsappCartText: string
  }
}

export const translations: { ar: LocaleDictionary; en: LocaleDictionary } = {
  ar: {
    announcement: {
      regionAria: 'تنبيهات المتجر والخدمات',
      freeShipping: 'شحن سريع مجاني لجميع مناطق المملكة للطلبات المؤهلة',
      vatNotice: 'جميع الأسعار تشمل ضريبة القيمة المضافة',
      whatsappCare: 'خدمة العملاء عبر واتساب',
      contactNumber: '+966 50 000 0000',
    },
    nav: {
      home: 'الرئيسية',
      catalogue: 'الكتالوج',
      stores: 'فروعنا والمتاجر',
      searchPlaceholder: 'ابحث عن المنتجات...',
      searchAria: 'بحث في المنتجات',
      searchSubmit: 'تنفيذ البحث',
      wishlist: 'قائمة المفضلة',
      cart: 'سلة المشتريات',
      signIn: 'تسجيل الدخول',
      account: 'حسابي',
      menu: 'فتح القائمة الرئيسية',
      closeMenu: 'إغلاق القائمة',
      switchLanguage: 'تغيير اللغة',
      switchLanguageEn: 'التبديل إلى الإنجليزية',
      switchLanguageAr: 'التبديل إلى العربية',
      categoriesAria: 'أقسام المتجر الرئيسية',
      currency: 'ر.س',
      flashSaleLabel: 'عروض حصرية:',
      flashSaleText: 'خصم يصل إلى ٣٠٪ على باقات إنارة المنازل — لفترة محدودة',
      flashSaleLink: 'تسوق الآن',
    },
    drawer: {
      categoriesTitle: 'أقسام المنتجات',
      indoor: 'إضاءة داخلية',
      outdoor: 'إضاءة خارجية',
      magnetic: 'مسارات مغناطيسية 48V',
      profiles: 'بروفايلات وأشرطة LED',
      stores: 'الفروع والمعارض',
      support: 'خدمة العملاء',
      languageToggle: 'English',
    },
    auth: {
      signInTab: 'تسجيل الدخول',
      createAccountTab: 'إنشاء حساب جديد',
      welcomeTitle: 'مرحباً بك في كاريزما',
      welcomeSubtitle: 'سجل دخولك لمتابعة مشترياتك أو أنشئ حساباً لحفظ اختياراتك وتفضيلاتك.',
      emailLabel: 'البريد الإلكتروني',
      emailPlaceholder: 'name@example.com',
      nameLabel: 'الاسم الكامل (بالإنجليزية)',
      namePlaceholder: 'Tariq Al-Mansoor',
      nameArLabel: 'الاسم بالعربية (اختياري)',
      nameArPlaceholder: 'طارق المنصور',
      passwordLabel: 'كلمة المرور',
      passwordPlaceholder: '••••••••••••',
      confirmPasswordLabel: 'تأكيد كلمة المرور',
      phoneLabel: 'رقم الجوال (اختياري)',
      phonePlaceholder: '05XXXXXXXX',
      signInButton: 'تسجيل الدخول',
      createAccountButton: 'إنشاء الحساب',
      continueAsGuest: 'المتابعة كزائر إلى الكتالوج ←',
      strengthLabel: 'مستوى الأمان',
      strengthWeak: 'ضعيفة',
      strengthMedium: 'متوسطة',
      strengthStrong: 'قوية',
      strengthVeryStrong: 'قوية جداً',
      reqMinLength: '٨ أحرف كحد أدنى',
      reqUppercase: 'حرف كبير (Uppercase)',
      reqNumber: 'رقم واحد على الأقل',
      reqSymbol: 'رمز خاص (!@#$%...)',
      adminPortalTitle: 'بوابة موظفي وإدارة كاريزما',
      adminPortalNotice: 'تسجيل دخول الموظفين والإدارة',
      adminIdLabel: 'البريد الإلكتروني المهني',
      adminPasswordLabel: 'كلمة المرور',
      adminLoginButton: 'تسجيل الدخول إلى لوحة التحكم ←',
      returnToStore: 'العودة إلى المتجر',
    },
    catalog: {
      allFilters: 'جميع الفلاتر',
      filterDrawerTitle: 'تصفية المنتجات',
      opticalSpecs: 'المواصفات الفنية',
      colorTemp: 'درجة حرارة اللون (CCT)',
      glareRating: 'مستوى التوهج (UGR)',
      beamAngle: 'زاوية الإشعاع',
      cutoutDiameter: 'قطر فتحة السقف',
      finish: 'اللون والهيكل',
      brands: 'العلامات التجارية',
      priceRange: 'نطاق السعر',
      inStockOnly: 'المتوفر حالياً فقط',
      clearFilters: 'إعادة ضبط الفلاتر',
      applyFilters: 'عرض النتائج',
      sortBy: 'ترتيب حسب',
      sortFeatured: 'المميزة',
      sortNewest: 'الأحدث',
      sortPriceAsc: 'السعر: من الأقل إلى الأعلى',
      sortPriceDesc: 'السعر: من الأعلى إلى الأقل',
      sortLowGlare: 'الأقل توهجاً (UGR)',
      sortHighCri: 'الأعلى نقاءً لونياً (CRI)',
      noProductsFound: 'لم نتمكن من العثور على منتجات مطابقة',
      noProductsHint:
        'جرّب تعديل خيارات التصفية أو البحث عن كلمات أوسع مثل "سبوت لايت" أو "مسار مغناطيسي".',
      resultsCount: 'منتج معتمد',
      searchTitle: 'البحث الفوري في الكتالوج',
      searchPlaceholder: 'ابحث عن سبوت لايت، قطر، أو ماركة...',
      searchHint: 'اكتب حرفين على الأقل لإظهار المنتجات والأقسام المقترحة',
      viewAllResults: 'عرض جميع النتائج',
      vatIncluded: 'شامل ضريبة القيمة المضافة',
      quickAdd: 'إضافة سريعة',
      inStock: 'متوفر في المخزون',
      outOfStock: 'نفد من المخزون',
      availableUnits: 'قطعة متوفرة',
      specSheetDownload: 'تحميل ورقة المواصفات الفنية PDF',
      previewBanner: 'وضع المعاينة — أنت تشاهد مسودة غير منشورة للواجهة الرئيسية',
      exitPreview: 'إنهاء المعاينة',
      publishChanges: 'نشر التغييرات لجميع العملاء',
      saveDraft: 'حفظ كمسودة',
      categories: 'التصنيفات',
      productsTitle: 'المنتجات',
      brandsTitle: 'العلامات التجارية',
      categoriesTitle: 'التصنيفات',
      specsSectionTitle: 'المواصفات الفنية',
      selectCategoryForSpecsHint:
        'اختر تصنيفاً لإظهار فلاتر المواصفات الفنية الخاصة به (مثل درجة اللون أو زاوية الإشعاع أو الحماية IP)',
      showMore: 'عرض المزيد',
      showLess: 'عرض أقل',
      activeFiltersLabel: 'الفلاتر النشطة:',
    },
    footer: {
      brandTagline:
        'كاريزما الشرق الأوسط — متجرك الموثوق لحلول الإضاءة الحديثة، المسارات المغناطيسية، والمستلزمات الكهربائية بجودة موثوقة وأسعار منافسة.',
      brandBio:
        'شركة كاريزما ميدل إيست لمستلزمات الإنارة والأنظمة الذكية، ومقرها في المملكة العربية السعودية.',
      address: 'طريق الملك فهد، الرياض، المملكة العربية السعودية',
      contactTitle: 'اتصل بنا',
      contactPhone: '+966 12 654 3210',
      contactEmail: 'care@karizma.sa',
      contactHours: 'السبت – الخميس: 9:00 ص – 10:00 م',
      contactDays: 'السبت – الخميس:',
      contactTime: '9:00 ص – 10:00 م',
      moreAboutTitle: 'المزيد عنا',
      aboutKarizma: 'عن كاريزما',
      careers: 'الوظائف',
      contactUs: 'تواصل معنا',
      ourStores: 'فروعنا ومتاجرنا',
      faq: 'الأسئلة الشائعة',
      corporateLegalTitle: 'الأنظمة والسياسات',
      refundPolicy: 'سياسة الاستبدال والاسترجاع',
      privacyPolicy: 'سياسة الخصوصية',
      termsOfService: 'شروط الخدمة',
      shippingTerms: 'شروط الشحن والتوصيل',
      vatCertificate: 'شهادة تسجيل ضريبة القيمة المضافة',
      crCertificate: 'شهادة السجل التجاري',
      vatNumber: 'الرقم الضريبي: ٣١٠٢٩٤٨٥٧٢٠٠٠٠٣',
      crNumber: 'س.ت: 1010884920',
      splAddress: 'العنوان الوطني: طريق الملك فهد، الرياض، المملكة العربية السعودية',
      customerCareTitle: 'خدمة العملاء والدعم',
      careStores: 'فروع المتجر بالمملكة',
      careOrderTracking: 'تتبع مسار شحنتك',
      careWarranty: 'سياسة الضمان والاستبدال',
      careFaq: 'الأسئلة الشائعة والمواصفات',
      careContact: 'تواصل مع الدعم الفني',
      complianceTitle: 'الامتثال وحقوق المستهلك',
      complianceMoc: 'متجر موثق لدى المركز السعودي للأعمال والتجارة الإلكترونية',
      complianceReturns: 'استبدال واسترجاع مرن خلال ١٤ يوماً وفق اشتراطات وزارة التجارة',
      complianceCr: 'سجل تجاري سعودي سارٍ ومعتمد لكافة المنتجات المعروضة',
      paymentMethodsAria: 'طرق الدفع المعتمدة',
      allRightsReserved: 'كاريزما الشرق الأوسط للإنارة. جميع الحقوق محفوظة.',
      mada: 'مدى',
      applePay: 'أبل باي',
      visa: 'فيزا',
      mastercard: 'ماستركارد',
    },
    pdp: {
      sku: 'رمز المنتج (SKU)',
      selectOptions: 'اختر المواصفات المطلوبة',
      inStockCount: 'متوفر في المخزون',
      outOfStock: 'نفد من المخزون حالياً',
      warehouseAvailability: 'التوفر حسب الفروع والمستودعات',
      branchStockCount: 'متوفر',
      branchOutOfStock: 'غير متوفر حالياً',
      addToCart: 'إضافة إلى السلة',
      saveToWishlist: 'حفظ في المفضلة',
      savedInWishlist: 'محفوظ في المفضلة',
      downloadSpecSheet: 'تحميل ورقة المواصفات الفنية PDF',
      specsHeading: 'المواصفات الفنية للمنتج',
      relatedHeading: 'منتجات ذات صلة من نفس القسم',
      viewAllCategory: 'عرض جميع منتجات القسم',
      unavailableTitle: 'هذا المنتج لم يعد متوفراً',
      unavailableDesc:
        'عذراً، هذا المنتج غير متاح للبيع حالياً أو تم إيقافه. يمكنك استعراض البدائل المتوفرة في نفس القسم أو العلامة التجارية.',
      browseCategory: 'تصفح القسم',
      browseBrand: 'تصفح العلامة التجارية',
      browseCatalogue: 'تصفح الكتالوج',
      vatIncludedRate: 'شامل ضريبة القيمة المضافة ({rate}%)',
      installmentPrefix: 'أو قسّمها على 4 دفعات بدون فوائد بقيمة',
      installmentSuffix: 'شهرياً',
      freeShippingOver: 'توصيل مجاني للطلبات بقيمة {threshold} ⃁ فأكثر',
      flatShippingNotice: 'رسوم التوصيل السريع الثابتة: {fee} ⃁',
      zoomHint: 'اضغط للتكبير',
      closeZoom: 'إغلاق التكبير',
      warrantyNote: 'ضمان رسمي معتمد لمدة 5 سنوات',
      returnsNote: 'استبدال واسترجاع خلال 14 يوماً',
    },
    cart: {
      title: 'سلة المشتريات',
      drawerTitle: 'سلة المشتريات',
      itemsCount: 'منتجات',
      continueShopping: 'متابعة التسوق',
      clearCart: 'تفريغ السلة',
      shareCart: 'مشاركة السلة',
      moveToWishlist: 'نقل للمفضلة',
      remove: 'حذف',
      each: 'للقطعة',
      vatIncluded: 'شامل الضريبة',
      orderSummary: 'ملخص الطلب',
      subtotalExclVat: 'المجموع الفرعي (قبل الضريبة)',
      includedVat: 'ضريبة القيمة المضافة المشمولة ({rate}%)',
      shippingLabel: 'رسوم التوصيل السريع',
      freeLabel: 'مجاني',
      freeShippingUnlocked: 'تم تفعيل الشحن السريع المجاني ✓',
      addMoreForFreeShipping: 'أضف منتجات بقيمة {amount} ⃁ للحصول على توصيل مجاني',
      standardDeliveryNotice: 'توصيل قياسي سريع لجميع مدن المملكة: {fee} ⃁',
      totalLabel: 'الإجمالي النهائي',
      allTaxesIncluded: 'شامل جميع الضرائب وضريبة القيمة المضافة',
      promoPlaceholder: 'أدخل كود الخصم',
      applyPromo: 'تطبيق',
      proceedToCheckout: 'إتمام الطلب والدفع',
      viewFullCart: 'عرض وتعديل السلة الكاملة',
      emptyTitle: 'سلة المشتريات فارغة حالياً',
      emptyDesc:
        'لم تقم بإضافة أي منتجات إضاءة أو مفاتيح إلى سلتك بعد. تصفح مجموعتنا الكاملة وابدأ التسوق.',
      exploreCatalogue: 'استكشف الكتالوج',
      recommendedTitle: 'أكمل طلبك بمنتجات مختارة',
      unavailableNotice: 'هذا المنتج لم يعد متوفراً',
      outOfStockNotice: 'نفد من المخزون حالياً',
      clampedNotice: 'تم تعديل الكمية تلقائياً حسب المتوفر في المخزون',
      secureCheckoutBadge: 'دفع إلكتروني مشفر وآمن 100%',
      warrantyBadge: 'ضمان رسمي 5 سنوات معتمد من ساسو',
      returnsBadge: 'استرجاع مجاني خلال 14 يوماً للمنتجات غير المركبة',
      acceptedPayments: 'طرق الدفع المقبولة',
    },
    wishlist: {
      title: 'قائمة المفضلة',
      drawerTitle: 'المفضلة',
      shareWishlist: 'مشاركة المفضلة',
      addAllToCart: 'إضافة الكل للسلة',
      moveToCart: 'أضف إلى السلة',
      viewFullWishlist: 'عرض صفحة المفضلة الكاملة',
      emptyTitle: 'قائمة المفضلة فارغة حالياً',
      emptyDesc:
        'لم تقم بحفظ أي منتجات بعد. اضغط على أيقونة القلب لحفظ وحدات الإضاءة والعودة إليها لاحقاً أو مشاركتها.',
      exploreCatalogue: 'تصفح المنتجات',
      recommendedTitle: 'منتجات مقترحة قد تعجبك',
      inStock: 'متوفر في المخزون',
      lowStock: 'كمية محدودة',
      outOfStock: 'نفد من المخزون',
      unavailableNotice: 'هذا المنتج لم يعد متوفراً',
    },
    share: {
      shareWishlistTitle: 'مشاركة قائمة المفضلة',
      shareCartTitle: 'مشاركة سلة المشتريات',
      shareWishlistSubtitle:
        'شارك هذه القائمة عبر الرابط المباشر أو الواتساب دون الحاجة لإنشاء حساب.',
      shareCartSubtitle:
        'شارك محتويات سلتك كنسخة للقراءة فقط ليتمكن الطرف الآخر من إضافتها لسلته بضغطة واحدة.',
      directLinkLabel: 'رابط المشاركة المباشر',
      copyLink: 'نسخ الرابط',
      copied: 'تم النسخ',
      quickChannels: 'قنوات المشاركة السريعة',
      whatsappChannel: 'مشاركة عبر واتساب',
      emailChannel: 'إرسال بالبريد الإلكتروني',
      validityNotice: 'رابط عام للقراءة فقط • يعرض التوفر الفعلي في المستودعات',
      close: 'إغلاق',
      sharedWishlistHeader: 'قائمة مفضلة مشاركة',
      sharedCartHeader: 'سلة مشتريات مشاركة',
      copyAllToCart: 'نسخ الكل إلى سلتي',
      addToMyCart: 'إضافة إلى سلتي',
      availableItemsLabel: 'منتجات متوفرة',
      unavailableItemNotice: 'هذا المنتج لم يعد متوفراً',
      invalidShareTitle: 'رابط المشاركة غير صالح أو منتهي الصلاحية',
      invalidShareDesc:
        'لم نتمكن من العثور على القائمة المطلوبة. يمكنك تصفح الكتالوج الكامل لمتجر كاريزما.',
      whatsappWishlistText: 'تصفح قائمة المنتجات المحفوظة لدي من متجر كاريزما الشرق الأوسط:',
      whatsappCartText: 'تصفح سلة المشتريات الخاصة بي من متجر كاريزما الشرق الأوسط:',
    },
  },
  en: {
    announcement: {
      regionAria: 'Store Announcements and Services',
      freeShipping: 'Free express delivery across KSA on qualifying orders',
      vatNotice: 'All prices include ZATCA VAT',
      whatsappCare: 'Customer Care via WhatsApp',
      contactNumber: '+966 50 000 0000',
    },
    nav: {
      home: 'Home',
      catalogue: 'Catalogue',
      stores: 'Branches & Stores',
      searchPlaceholder: 'Search Products',
      searchAria: 'Search Products',
      searchSubmit: 'Submit search',
      wishlist: 'Wishlist',
      cart: 'Shopping Cart',
      signIn: 'Sign In',
      account: 'My Account',
      menu: 'Open main navigation menu',
      closeMenu: 'Close navigation menu',
      switchLanguage: 'Switch Language',
      switchLanguageEn: 'Switch to English',
      switchLanguageAr: 'التحويل إلى العربية',
      categoriesAria: 'Main store categories',
      currency: 'SAR',
      flashSaleLabel: 'SPECIAL OFFER:',
      flashSaleText: 'Up to 30% off home lighting packages — Limited time',
      flashSaleLink: 'Shop Now',
    },
    drawer: {
      categoriesTitle: 'Product Categories',
      indoor: 'Indoor Lighting',
      outdoor: 'Outdoor Lighting',
      magnetic: '48V Magnetic Tracks',
      profiles: 'LED Profiles & Strips',
      stores: 'Store Branches',
      support: 'Customer Support',
      languageToggle: 'العربية',
    },
    auth: {
      signInTab: 'Sign In',
      createAccountTab: 'Create Account',
      welcomeTitle: 'Welcome to Karizma',
      welcomeSubtitle: 'Sign in to track orders or create a new account to save preferences.',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      nameLabel: 'Full Name (English)',
      namePlaceholder: 'Tariq Al-Mansoor',
      nameArLabel: 'Name in Arabic (Optional)',
      nameArPlaceholder: 'طارق المنصور',
      passwordLabel: 'Password',
      passwordPlaceholder: '••••••••••••',
      confirmPasswordLabel: 'Confirm Password',
      phoneLabel: 'Mobile Number (Optional)',
      phonePlaceholder: '05XXXXXXXX',
      signInButton: 'Sign In',
      createAccountButton: 'Create Account',
      continueAsGuest: 'Continue as Guest to Catalogue →',
      strengthLabel: 'Password Strength',
      strengthWeak: 'Weak',
      strengthMedium: 'Fair',
      strengthStrong: 'Strong',
      strengthVeryStrong: 'Very Strong',
      reqMinLength: '8+ characters minimum',
      reqUppercase: 'Uppercase letter',
      reqNumber: 'At least one number',
      reqSymbol: 'Special symbol (!@#$%...)',
      adminPortalTitle: 'Karizma Staff & Management',
      adminPortalNotice: 'Staff & Management Sign In',
      adminIdLabel: 'Work Email',
      adminPasswordLabel: 'Password',
      adminLoginButton: 'Sign In to Dashboard →',
      returnToStore: 'Return to Store',
    },
    catalog: {
      allFilters: 'All Filters',
      filterDrawerTitle: 'Filter Products',
      opticalSpecs: 'Technical Specifications',
      colorTemp: 'Color Temperature (CCT)',
      glareRating: 'Glare Rating (UGR)',
      beamAngle: 'Beam Angle',
      cutoutDiameter: 'Cutout Size',
      finish: 'Color / Finish',
      brands: 'Brand',
      priceRange: 'Price Range',
      inStockOnly: 'In Stock Only',
      clearFilters: 'Clear All',
      applyFilters: 'Apply Filters',
      sortBy: 'Sort by',
      sortFeatured: 'Featured',
      sortNewest: 'Newest Arrivals',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortLowGlare: 'Lowest Glare (UGR)',
      sortHighCri: 'Highest Color Rendering (CRI)',
      noProductsFound: 'No matching products found',
      noProductsHint:
        'Try loosening your filter choices or search for general terms like "downlight" or "track".',
      resultsCount: 'items available',
      searchTitle: 'Instant Catalog Search',
      searchPlaceholder: 'Search products, cutout Ø, or brand...',
      searchHint: 'Type at least 2 characters to view instant matches',
      viewAllResults: 'View All Results',
      vatIncluded: 'Includes ZATCA VAT',
      quickAdd: 'Quick Add',
      inStock: 'In Stock',
      outOfStock: 'Out of Stock',
      availableUnits: 'units available',
      specSheetDownload: 'Download Technical PDF Cut-Sheet',
      previewBanner: 'Preview Mode — Viewing Unpublished Draft Changes',
      exitPreview: 'Exit Preview',
      publishChanges: 'Publish Changes Live',
      saveDraft: 'Save Draft',
      categories: 'Categories',
      productsTitle: 'Products',
      brandsTitle: 'Brands',
      categoriesTitle: 'Categories',
      specsSectionTitle: 'Technical Specifications',
      selectCategoryForSpecsHint:
        'Choose a category above to reveal technical filters (color temp, beam angle, IP rating...)',
      showMore: 'Show More',
      showLess: 'Show Less',
      activeFiltersLabel: 'Active Filters:',
    },
    footer: {
      brandTagline:
        'Karizma Middle East — Your trusted retail destination for modern lighting products, 48V magnetic tracks, and electrical supplies with verified quality and competitive pricing.',
      brandBio:
        'Karizma Middle East is a lighting and smart hardware supplier based in Jeddah, Saudi Arabia.',
      address: 'King Fahd Road, Riyadh, Kingdom of Saudi Arabia',
      contactTitle: 'Contact Us',
      contactPhone: '+966 12 654 3210',
      contactEmail: 'care@karizma.sa',
      contactHours: 'Saturday – Thursday: 9:00 AM – 10:00 PM',
      contactDays: 'Saturday – Thursday:',
      contactTime: '9:00 AM – 10:00 PM',
      moreAboutTitle: 'More About Us',
      aboutKarizma: 'About Karizma',
      careers: 'Careers',
      contactUs: 'Contact Us',
      ourStores: 'Our Stores',
      faq: 'FAQ',
      corporateLegalTitle: 'Corporate & Legal',
      refundPolicy: 'Refund Policy / Return & Exchange Policy',
      privacyPolicy: 'Privacy Policy',
      termsOfService: 'Terms of Service',
      shippingTerms: 'Shipping & Delivery Terms',
      vatCertificate: 'VAT Registration Certificate',
      crCertificate: 'Commercial Registration Certificate',
      vatNumber: 'ZATCA VAT: 310294857200003',
      crNumber: 'CR: 1010884920',
      splAddress: 'Saudi National Address: King Fahd Road, Riyadh, Kingdom of Saudi Arabia',
      customerCareTitle: 'Customer Care & Support',
      careStores: 'KSA Store Branches',
      careOrderTracking: 'Track Your Order',
      careWarranty: 'Warranty & Replacement Policy',
      careFaq: 'Technical FAQ & Specs',
      careContact: 'Contact Support',
      complianceTitle: 'Compliance & Consumer Rights',
      complianceMoc: 'Verified by Saudi Business Center & E-Commerce Council',
      complianceReturns: '14-Day return & exchange policy conforming to Ministry of Commerce',
      complianceCr: 'Official Saudi Commercial Register covering all catalog products',
      paymentMethodsAria: 'Accepted Payment Methods',
      allRightsReserved: 'Karizma Middle East Lighting. All rights reserved.',
      mada: 'Mada',
      applePay: 'Apple Pay',
      visa: 'Visa',
      mastercard: 'Mastercard',
    },
    pdp: {
      sku: 'SKU',
      selectOptions: 'Select Product Options',
      inStockCount: 'In Stock',
      outOfStock: 'Currently Out of Stock',
      warehouseAvailability: 'Branch & Warehouse Availability',
      branchStockCount: 'available',
      branchOutOfStock: 'Out of stock',
      addToCart: 'Add to Cart',
      saveToWishlist: 'Save to Wishlist',
      savedInWishlist: 'Saved in Wishlist',
      downloadSpecSheet: 'Download Technical Spec Sheet (PDF)',
      specsHeading: 'Technical Specifications',
      relatedHeading: 'Related Products in This Category',
      viewAllCategory: 'View All in Category',
      unavailableTitle: 'Product no longer available',
      unavailableDesc:
        'This product is currently unavailable or has been discontinued. You can explore available alternatives in the same category or brand.',
      browseCategory: 'Browse Category',
      browseBrand: 'Browse Brand',
      browseCatalogue: 'Browse Catalogue',
      vatIncludedRate: 'VAT Included ({rate}%)',
      installmentPrefix: 'Or 4 interest-free payments of',
      installmentSuffix: '',
      freeShippingOver: 'Free express delivery on orders over {threshold} ⃁',
      flatShippingNotice: 'Standard express delivery fee: {fee} ⃁',
      zoomHint: 'Click to zoom',
      closeZoom: 'Close zoom',
      warrantyNote: '5-Year Official Warranty',
      returnsNote: '14-Day Free Returns',
    },
    cart: {
      title: 'Shopping Cart',
      drawerTitle: 'Shopping Bag',
      itemsCount: 'items',
      continueShopping: 'Continue Shopping',
      clearCart: 'Clear Cart',
      shareCart: 'Share Cart',
      moveToWishlist: 'Move to Wishlist',
      remove: 'Remove',
      each: 'each',
      vatIncluded: 'VAT Included',
      orderSummary: 'Order Summary',
      subtotalExclVat: 'Subtotal (Excl. VAT)',
      includedVat: 'Included ZATCA VAT ({rate}%)',
      shippingLabel: 'Express KSA Delivery',
      freeLabel: 'FREE',
      freeShippingUnlocked: 'Free Express Delivery Unlocked ✓',
      addMoreForFreeShipping: 'Add {amount} ⃁ more for Free Express Delivery',
      standardDeliveryNotice: 'Standard KSA express delivery: {fee} ⃁',
      totalLabel: 'Total',
      allTaxesIncluded: 'All taxes & VAT included',
      promoPlaceholder: 'Enter Promo Code',
      applyPromo: 'Apply',
      proceedToCheckout: 'Proceed to Checkout',
      viewFullCart: 'View Full Cart',
      emptyTitle: 'Your Cart is Currently Empty',
      emptyDesc:
        'You have not added any lighting products or switches to your cart yet. Browse our catalog to start shopping.',
      exploreCatalogue: 'Explore Catalogue',
      recommendedTitle: 'Complete Your Setup',
      unavailableNotice: 'This product is no longer available',
      outOfStockNotice: 'Currently out of stock',
      clampedNotice: 'Quantity adjusted to match active warehouse stock',
      secureCheckoutBadge: '100% Encrypted & Secure Checkout',
      warrantyBadge: '5-Year Official SASO Warranty',
      returnsBadge: '14-Day Free Returns on Uninstalled Products',
      acceptedPayments: 'Accepted Payment Methods',
    },
    wishlist: {
      title: 'My Wishlist',
      drawerTitle: 'Wishlist',
      shareWishlist: 'Share Wishlist',
      addAllToCart: 'Add All to Cart',
      moveToCart: 'Add to Cart',
      viewFullWishlist: 'View Full Wishlist',
      emptyTitle: 'Your Wishlist is Currently Empty',
      emptyDesc:
        'You have not saved any products yet. Tap the heart icon on any item to save it for later or share your list.',
      exploreCatalogue: 'Explore Catalogue',
      recommendedTitle: 'Recommended for You',
      inStock: 'In Stock',
      lowStock: 'Low Stock',
      outOfStock: 'Out of Stock',
      unavailableNotice: 'This product is no longer available',
    },
    share: {
      shareWishlistTitle: 'Share Wishlist',
      shareCartTitle: 'Share Cart',
      shareWishlistSubtitle:
        'Share your saved items via link or WhatsApp — no account required for recipients.',
      shareCartSubtitle:
        'Share a read-only copy of your cart so anyone can copy all active items into their own cart.',
      directLinkLabel: 'Direct Share Link',
      copyLink: 'Copy Link',
      copied: 'Copied',
      quickChannels: 'Quick Share Channels',
      whatsappChannel: 'Share via WhatsApp',
      emailChannel: 'Share via Email',
      validityNotice: 'Public read-only link • Live stock & availability checked automatically',
      close: 'Close',
      sharedWishlistHeader: 'Shared Wishlist',
      sharedCartHeader: 'Shared Shopping Cart',
      copyAllToCart: 'Copy All to My Cart',
      addToMyCart: 'Add to My Cart',
      availableItemsLabel: 'available items',
      unavailableItemNotice: 'This product is no longer available',
      invalidShareTitle: 'Shared Link Not Found or Expired',
      invalidShareDesc:
        'We could not find this shared list. Feel free to browse our full lighting catalog.',
      whatsappWishlistText: 'Check out my saved items from Karizma Middle East:',
      whatsappCartText: 'Check out my shopping cart from Karizma Middle East:',
    },
  },
}
