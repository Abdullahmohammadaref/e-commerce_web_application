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
  },
}
