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
  footer: {
    brandTagline: string
    vatNumber: string
    crNumber: string
    splAddress: string
    departmentsTitle: string
    deptIndoor: string
    deptMagnetic: string
    deptOutdoor: string
    deptProfiles: string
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
      freeShipping: 'شحن سريع مجاني لجميع مناطق المملكة للطلبات فوق ١,٠٠٠ ر.س',
      vatNotice: 'جميع الأسعار تشمل ضريبة القيمة المضافة ١٥٪',
      whatsappCare: 'خدمة العملاء عبر واتساب',
      contactNumber: '+966 50 000 0000',
    },
    nav: {
      home: 'الرئيسية',
      catalogue: 'الكتالوج',
      stores: 'فروعنا والمتاجر',
      searchPlaceholder: 'ابحث عن وحدات الإنارة، المسارات، والسبوت لايت...',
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
      nameLabel: 'الاسم الكامل',
      namePlaceholder: 'محمد العبدالله',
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
      strengthVeryStrong: 'ممتازة',
      reqMinLength: '٨ أحرف كحد أدنى',
      reqUppercase: 'حرف كبير (Uppercase)',
      reqNumber: 'رقم واحد على الأقل',
      reqSymbol: 'رمز خاص (!@#$%...)',
      adminPortalTitle: 'بوابة إدارة العمليات والمتاجر',
      adminPortalNotice: 'دخول المصرح لهم فقط — موظفي وإدارة كاريزما',
      adminIdLabel: 'البريد الوظيفي / معرّف الإدارة',
      adminPasswordLabel: 'كلمة مرور الأمان',
      adminLoginButton: 'التحقق وفتح لوحة التحكم ←',
      returnToStore: '← العودة إلى متجر التجزئة',
    },
    footer: {
      brandTagline:
        'كاريزما الشرق الأوسط — متجرك الموثوق لحلول وحدات الإنارة الحديثة، المسارات المغناطيسية، والمستلزمات الكهربائية بجودة موثوقة وأسعار منافسة.',
      vatNumber: 'الرقم الضريبي (ZATCA): ٣١٠٢٩٤٨٥٧٢٠٠٠٠٣',
      crNumber: 'السجل التجاري: ١٠١٠٨٤٩٣٠٢',
      splAddress: 'العنوان الوطني: طريق الملك فهد، الرياض، المملكة العربية السعودية',
      departmentsTitle: 'أقسام الإنارة',
      deptIndoor: 'الإنارة الداخلية والسبوت لايت',
      deptMagnetic: 'أنظمة المسارات المغناطيسية 48V',
      deptOutdoor: 'الإنارة الخارجية والحدائق',
      deptProfiles: 'بروفايلات وأشرطة LED',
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
      freeShipping: 'Free express delivery across KSA for orders above 1,000 SAR',
      vatNotice: 'All prices include 15% ZATCA VAT',
      whatsappCare: 'Customer Care via WhatsApp',
      contactNumber: '+966 50 000 0000',
    },
    nav: {
      home: 'Home',
      catalogue: 'Catalogue',
      stores: 'Branches & Stores',
      searchPlaceholder: 'Search lighting fixtures, tracks, downlights...',
      searchAria: 'Search products',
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
      flashSaleText: 'Up to 30% off home lighting fixture packages — Limited time',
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
      nameLabel: 'Full Name',
      namePlaceholder: 'Mohammed Al-Abdullah',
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
      strengthMedium: 'Medium',
      strengthStrong: 'Strong',
      strengthVeryStrong: 'Very Strong',
      reqMinLength: '8+ characters minimum',
      reqUppercase: 'Uppercase letter',
      reqNumber: 'At least one number',
      reqSymbol: 'Special symbol (!@#$%...)',
      adminPortalTitle: 'Administration & Operations Suite',
      adminPortalNotice: 'Authorized Personnel Only — Karizma Staff & Operations',
      adminIdLabel: 'Work Email / Admin ID',
      adminPasswordLabel: 'Security Password',
      adminLoginButton: 'Authenticate & Open Dashboard →',
      returnToStore: '← Return to Customer Storefront',
    },
    footer: {
      brandTagline:
        'Karizma Middle East — Your trusted retail destination for modern lighting fixtures, 48V magnetic tracks, and electrical supplies with verified quality and competitive pricing.',
      vatNumber: 'ZATCA VAT: 310294857200003',
      crNumber: 'Commercial Registration: 1010849302',
      splAddress: 'Saudi National Address: King Fahd Road, Riyadh, Kingdom of Saudi Arabia',
      departmentsTitle: 'Lighting Departments',
      deptIndoor: 'Indoor Lighting & Downlights',
      deptMagnetic: '48V Magnetic Track Systems',
      deptOutdoor: 'Outdoor & Garden Fixtures',
      deptProfiles: 'LED Profiles & Strips',
      customerCareTitle: 'Customer Care & Support',
      careStores: 'KSA Store Branches',
      careOrderTracking: 'Track Your Order',
      careWarranty: 'Warranty & Replacement Policy',
      careFaq: 'Technical FAQ & Specs',
      careContact: 'Contact Support',
      complianceTitle: 'Compliance & Consumer Rights',
      complianceMoc: 'Verified by Saudi Business Center & E-Commerce Council',
      complianceReturns: '14-Day return & exchange policy conforming to Ministry of Commerce',
      complianceCr: 'Official Saudi Commercial Register covering all catalog fixtures',
      paymentMethodsAria: 'Accepted Payment Methods',
      allRightsReserved: 'Karizma Middle East Lighting. All rights reserved.',
      mada: 'Mada',
      applePay: 'Apple Pay',
      visa: 'Visa',
      mastercard: 'Mastercard',
    },
  },
}
