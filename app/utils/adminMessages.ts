/** Admin panel copy (English / Arabic). Admin routes are outside the storefront i18n routing. */
export const ADMIN_MESSAGES = {
  en: {
    brand: "Admin",
    "nav.dashboard": "Dashboard", "nav.products": "Products", "nav.inquiries": "Inquiries", "nav.categories": "Categories", "nav.branches": "Branches",
    "nav.settings": "Settings", "nav.admins": "Admins", "nav.audit": "Audit log", "nav.viewStore": "View store", "nav.theme": "Toggle theme",
    "nav.account": "Account", "nav.signOut": "Sign out", "nav.menu": "Menu", "nav.language": "العربية",
    "role.owner": "owner", "role.editor": "editor",
    "title.dashboard": "Dashboard", "title.products": "Products", "title.editProduct": "Edit product", "title.newProduct": "New product", "title.inquiries": "Inquiries",
    "title.categories": "Categories", "title.branches": "Branches", "title.settings": "Settings", "title.admins": "Admins", "title.audit": "Audit log", "title.account": "Account", "title.signIn": "Sign in",

    "c.save": "Save", "c.saving": "Saving…", "c.saved": "Saved", "c.cancel": "Cancel", "c.close": "Close", "c.edit": "Edit", "c.delete": "Delete", "c.deleted": "Deleted",
    "c.back": "Back", "c.view": "View", "c.create": "Create", "c.search": "Search", "c.all": "All", "c.prev": "Previous page", "c.next": "Next page", "c.actions": "Actions",
    "c.order": "Order", "c.slug": "Slug", "c.nameEn": "Name (English)", "c.nameAr": "Name (Arabic)", "c.never": "never", "c.you": "you", "c.requestFailed": "Request failed",
    "c.nothing": "Nothing here.", "c.discard": "Discard unsaved changes?", "c.required": "required",

    "login.title": "Sign in", "login.sub": "Staff access only. Activity is logged.", "login.email": "Email", "login.password": "Password",
    "login.submit": "Sign in", "login.busy": "Signing in…", "login.tooMany": "Too many attempts. Try again later.", "login.failed": "Sign-in failed",

    "dash.newInq": "New inquiries", "dash.products": "Products ({n} live)", "dash.featured": "Featured", "dash.noPrice": "Without price",
    "dash.chart": "Inquiries — last 14 days", "dash.top": "Most viewed", "dash.latest": "Latest inquiries", "dash.noInq": "No inquiries yet.",
    "dash.keepalive": "Database keep-alive", "dash.lastPing": "Last ping", "dash.pings": "Total pings: {n}.",
    "dash.kaNote": "A daily Vercel Cron hits /api/cron/keepalive so the free-tier Supabase project is never paused for inactivity.",

    "p.searchPh": "Search name, brand, SKU…", "p.status": "Status", "p.published": "Published", "p.drafts": "Drafts", "p.featured": "Featured", "p.noPrice": "No price",
    "p.allCats": "All categories", "p.new": "New product", "p.product": "Product", "p.price": "Price", "p.stock": "Stock", "p.live": "Live",
    "p.unverified": "unverified", "p.duplicate": "Duplicate", "p.duplicated": "Duplicated as draft", "p.none": "No products found.",
    "p.confirmDelete": "Delete “{name}”? This also deletes its uploaded photos and cannot be undone.", "p.pager": "{n} products · page {p} / {t}",
    "stock.in_stock": "in stock", "stock.low": "few left", "stock.out": "out of stock", "stock.ask": "ask",

    "e.details": "Details", "e.nameEn": "Name (English) *", "e.nameAr": "Name (Arabic) *", "e.descEn": "Description (English)", "e.descAr": "Description (Arabic)",
    "e.brand": "Brand", "e.brandPh": "Samsung, Xiaomi…", "e.category": "Category *", "e.specs": "Specs (short line)", "e.storage": "Storage",
    "e.photos": "Photos", "e.saveFirst": "Save the product first, then upload photos.", "e.drop": "Drop photos here, paste, or click to choose",
    "e.dropHint": "JPG, PNG, WebP, AVIF, HEIC · up to 8 MB each · 12 max. Images are re-encoded to WebP and metadata (GPS/EXIF) is removed.",
    "e.cover": "Cover", "e.moveEarlier": "Move photo {n} earlier", "e.moveLater": "Move photo {n} later", "e.deletePhoto": "Delete photo {n}",
    "e.reorderHint": "Drag to reorder (or use the arrows). The first photo is the cover.", "e.pricing": "Pricing & stock", "e.price": "Price (EGP)",
    "e.pricePh": "Leave empty to show “Ask for price”", "e.compare": "Compare-at price", "e.verified": "Show price publicly (verified)", "e.stock": "Stock",
    "e.stockAsk": "Ask for availability", "e.stockIn": "In stock", "e.stockLow": "Few left", "e.stockOut": "Out of stock", "e.condition": "Condition",
    "e.condNew": "New", "e.condUsed": "Used", "e.condRef": "Refurbished", "e.visibility": "Visibility", "e.published": "Published", "e.featured": "Featured on home page",
    "e.slug": "URL slug *", "e.sku": "SKU / reference", "e.sort": "Sort order", "e.unsaved": "Unsaved changes", "e.createBtn": "Create product", "e.saveBtn": "Save (Ctrl+S)",
    "e.created": "Product created — now add photos", "e.badType": "Choose JPG, PNG, WebP, AVIF or HEIC images", "e.tooBig": "{name} is over 8 MB",
    "e.max": "Max 12 photos per product", "e.uploaded": "Uploaded {name}", "e.uploadFailed": "Upload failed ({s})", "e.orderSaved": "Order saved",
    "e.confirmPhoto": "Delete this photo?", "e.photoDeleted": "Photo deleted",

    "cat.lead": "Categories appear as chips, home tiles and SEO landing pages (/category/slug).", "cat.new": "New category", "cat.edit": "Edit category",
    "cat.name": "Name", "cat.group": "Group", "cat.icon": "Icon", "cat.phones": "Phones", "cat.acc": "Accessories",
    "cat.confirmDelete": "Delete “{name}”? Only possible when it has no products.",

    "br.lead": "Each active branch gets its own WhatsApp routing, map and contact card.", "br.new": "New branch", "br.edit": "Edit branch", "br.branch": "Branch",
    "br.whatsapp": "WhatsApp", "br.mapQuery": "Map query", "br.active": "Active", "br.noAddress": "No address yet", "br.addrEn": "Address (English)",
    "br.addrAr": "Address (Arabic)", "br.hoursEn": "Hours (English)", "br.hoursAr": "Hours (Arabic)", "br.hoursPh": "Daily 11:00–01:00", "br.phone": "WhatsApp number *",
    "br.phoneHint": "International format, digits only, no +.", "br.mapHint": "Best: exact “lat,lng” coordinates.", "br.activeLabel": "Active (shown on site)",
    "br.confirmDelete": "Delete branch “{name}”?",

    "inq.total": "{n} total", "inq.branch": "Branch", "inq.product": "Product", "inq.name": "Name", "inq.phone": "Phone", "inq.note": "Note", "inq.reply": "Reply",
    "inq.markContacted": "Contacted", "inq.markClosed": "Close", "inq.markSpam": "Spam", "inq.noteBtn": "Note", "inq.notePrompt": "Internal note", "inq.noteSaved": "Note saved",
    "inq.marked": "Marked {s}", "inq.confirmDelete": "Delete this inquiry permanently?",
    "st.new": "new", "st.contacted": "contacted", "st.closed": "closed", "st.spam": "spam", "st.all": "all",
    "kind.product": "product", "kind.repair": "repair", "kind.general": "general",
    "m.ask": "ask", "m.visit": "visit", "m.delivery": "delivery", "m.store": "drop-off", "m.pickup": "pickup",
    "d.area": "Area", "d.address": "Address", "d.notes": "Notes", "d.device": "Device", "d.brand": "Brand", "d.model": "Model", "d.issue": "Issue", "d.time": "Time",

    "set.store": "Store", "set.name": "Store name", "set.wa": "Main WhatsApp", "set.waHint": "Digits only, international format.", "set.email": "Public email",
    "set.cityEn": "City (English)", "set.cityAr": "City (Arabic)", "set.annEn": "Announcement bar (English)", "set.annAr": "Announcement bar (Arabic)",
    "set.annPh": "Leave empty to hide", "set.fb": "Facebook URL", "set.ig": "Instagram URL", "set.tt": "TikTok URL", "set.saveBtn": "Save settings",
    "set.saved": "Settings saved — live within a minute",

    "u.lead": "Owners manage settings, admins, deletions and the audit log. Editors manage catalogue and inquiries.", "u.add": "Add admin", "u.email": "Email",
    "u.role": "Role", "u.lastSignIn": "Last sign-in", "u.remove": "Remove", "u.tempPw": "Temporary password (12+ chars)",
    "u.pwHint": "Ask them to change it from Account after first sign-in.", "u.owner": "Owner", "u.editor": "Editor", "u.created": "Admin created. Share the password securely.",
    "u.confirmRemove": "Remove {email}? Their account is deleted and access is revoked immediately.",

    "a.when": "When", "a.who": "Who", "a.action": "Action", "a.entity": "Entity", "a.details": "Details",

    "acc.change": "Change password", "acc.signedIn": "Signed in as {email} ({role}).", "acc.current": "Current password", "acc.new": "New password (12+ characters)",
    "acc.confirm": "Confirm new password", "acc.update": "Update password", "acc.mismatch": "Passwords do not match", "acc.changed": "Password changed",
  },
  ar: {
    brand: "لوحة التحكم",
    "nav.dashboard": "الرئيسية", "nav.products": "المنتجات", "nav.inquiries": "الطلبات", "nav.categories": "الأقسام", "nav.branches": "الفروع",
    "nav.settings": "الإعدادات", "nav.admins": "المشرفون", "nav.audit": "سجل النشاط", "nav.viewStore": "عرض المتجر", "nav.theme": "تبديل المظهر",
    "nav.account": "الحساب", "nav.signOut": "تسجيل الخروج", "nav.menu": "القائمة", "nav.language": "English",
    "role.owner": "مالك", "role.editor": "محرر",
    "title.dashboard": "الرئيسية", "title.products": "المنتجات", "title.editProduct": "تعديل منتج", "title.newProduct": "منتج جديد", "title.inquiries": "الطلبات",
    "title.categories": "الأقسام", "title.branches": "الفروع", "title.settings": "الإعدادات", "title.admins": "المشرفون", "title.audit": "سجل النشاط", "title.account": "الحساب", "title.signIn": "تسجيل الدخول",

    "c.save": "حفظ", "c.saving": "جاري الحفظ…", "c.saved": "تم الحفظ", "c.cancel": "إلغاء", "c.close": "إغلاق", "c.edit": "تعديل", "c.delete": "حذف", "c.deleted": "تم الحذف",
    "c.back": "رجوع", "c.view": "عرض", "c.create": "إنشاء", "c.search": "بحث", "c.all": "الكل", "c.prev": "الصفحة السابقة", "c.next": "الصفحة التالية", "c.actions": "إجراءات",
    "c.order": "الترتيب", "c.slug": "الرابط", "c.nameEn": "الاسم (إنجليزي)", "c.nameAr": "الاسم (عربي)", "c.never": "أبدًا", "c.you": "أنت", "c.requestFailed": "فشل الطلب",
    "c.nothing": "لا يوجد شيء هنا.", "c.discard": "تجاهل التعديلات غير المحفوظة؟", "c.required": "مطلوب",

    "login.title": "تسجيل الدخول", "login.sub": "للموظفين فقط. يتم تسجيل كل النشاط.", "login.email": "البريد الإلكتروني", "login.password": "كلمة المرور",
    "login.submit": "دخول", "login.busy": "جاري الدخول…", "login.tooMany": "محاولات كثيرة. حاول لاحقًا.", "login.failed": "فشل تسجيل الدخول",

    "dash.newInq": "طلبات جديدة", "dash.products": "منتج ({n} منشور)", "dash.featured": "مميز", "dash.noPrice": "بدون سعر",
    "dash.chart": "الطلبات — آخر 14 يوم", "dash.top": "الأكثر مشاهدة", "dash.latest": "أحدث الطلبات", "dash.noInq": "لا توجد طلبات بعد.",
    "dash.keepalive": "إبقاء قاعدة البيانات نشطة", "dash.lastPing": "آخر نبضة", "dash.pings": "إجمالي النبضات: {n}.",
    "dash.kaNote": "مهمة Vercel يومية تستدعي ‎/api/cron/keepalive‎ حتى لا يتوقف مشروع Supabase المجاني بسبب عدم النشاط.",

    "p.searchPh": "ابحث بالاسم أو الماركة أو الكود…", "p.status": "الحالة", "p.published": "منشور", "p.drafts": "مسودات", "p.featured": "مميز", "p.noPrice": "بدون سعر",
    "p.allCats": "كل الأقسام", "p.new": "منتج جديد", "p.product": "المنتج", "p.price": "السعر", "p.stock": "المخزون", "p.live": "منشور",
    "p.unverified": "غير مؤكد", "p.duplicate": "نسخ", "p.duplicated": "تم النسخ كمسودة", "p.none": "لا توجد منتجات.",
    "p.confirmDelete": "حذف «{name}»؟ سيتم حذف صوره المرفوعة أيضًا ولا يمكن التراجع.", "p.pager": "{n} منتج · صفحة {p} / {t}",
    "stock.in_stock": "متوفر", "stock.low": "كمية محدودة", "stock.out": "غير متوفر", "stock.ask": "اسأل",

    "e.details": "التفاصيل", "e.nameEn": "الاسم (إنجليزي) *", "e.nameAr": "الاسم (عربي) *", "e.descEn": "الوصف (إنجليزي)", "e.descAr": "الوصف (عربي)",
    "e.brand": "الماركة", "e.brandPh": "سامسونج، شاومي…", "e.category": "القسم *", "e.specs": "المواصفات (سطر قصير)", "e.storage": "السعة",
    "e.photos": "الصور", "e.saveFirst": "احفظ المنتج أولًا، ثم ارفع الصور.", "e.drop": "اسحب الصور هنا أو الصقها أو اضغط للاختيار",
    "e.dropHint": "JPG أو PNG أو WebP أو AVIF أو HEIC · حتى 8 ميجا للصورة · 12 صورة كحد أقصى. يتم تحويل الصور إلى WebP وحذف بيانات الموقع (GPS/EXIF).",
    "e.cover": "الغلاف", "e.moveEarlier": "تقديم الصورة {n}", "e.moveLater": "تأخير الصورة {n}", "e.deletePhoto": "حذف الصورة {n}",
    "e.reorderHint": "اسحب لإعادة الترتيب (أو استخدم الأسهم). الصورة الأولى هي الغلاف.", "e.pricing": "السعر والمخزون", "e.price": "السعر (ج.م)",
    "e.pricePh": "اتركه فارغًا لعرض «اسأل عن السعر»", "e.compare": "السعر قبل الخصم", "e.verified": "إظهار السعر للعملاء (مؤكد)", "e.stock": "المخزون",
    "e.stockAsk": "اسأل عن التوفر", "e.stockIn": "متوفر", "e.stockLow": "كمية محدودة", "e.stockOut": "غير متوفر", "e.condition": "الحالة",
    "e.condNew": "جديد", "e.condUsed": "مستعمل", "e.condRef": "متجدد", "e.visibility": "الظهور", "e.published": "منشور", "e.featured": "مميز في الصفحة الرئيسية",
    "e.slug": "رابط المنتج *", "e.sku": "الكود / المرجع", "e.sort": "الترتيب", "e.unsaved": "تعديلات غير محفوظة", "e.createBtn": "إنشاء المنتج", "e.saveBtn": "حفظ (Ctrl+S)",
    "e.created": "تم إنشاء المنتج — أضف الصور الآن", "e.badType": "اختر صور JPG أو PNG أو WebP أو AVIF أو HEIC", "e.tooBig": "{name} أكبر من 8 ميجا",
    "e.max": "الحد الأقصى 12 صورة للمنتج", "e.uploaded": "تم رفع {name}", "e.uploadFailed": "فشل الرفع ({s})", "e.orderSaved": "تم حفظ الترتيب",
    "e.confirmPhoto": "حذف هذه الصورة؟", "e.photoDeleted": "تم حذف الصورة",

    "cat.lead": "الأقسام تظهر كأزرار تصفية وبطاقات في الرئيسية وصفحات مخصصة لمحركات البحث (‎/category/slug‎).", "cat.new": "قسم جديد", "cat.edit": "تعديل القسم",
    "cat.name": "الاسم", "cat.group": "المجموعة", "cat.icon": "الأيقونة", "cat.phones": "موبايلات", "cat.acc": "إكسسوارات",
    "cat.confirmDelete": "حذف «{name}»؟ ممكن فقط لو القسم مفيهوش منتجات.",

    "br.lead": "كل فرع نشط له رقم واتساب وخريطة وبطاقة تواصل خاصة به.", "br.new": "فرع جديد", "br.edit": "تعديل الفرع", "br.branch": "الفرع",
    "br.whatsapp": "واتساب", "br.mapQuery": "موقع الخريطة", "br.active": "نشط", "br.noAddress": "لا يوجد عنوان بعد", "br.addrEn": "العنوان (إنجليزي)",
    "br.addrAr": "العنوان (عربي)", "br.hoursEn": "المواعيد (إنجليزي)", "br.hoursAr": "المواعيد (عربي)", "br.hoursPh": "يوميًا 11:00–01:00", "br.phone": "رقم واتساب *",
    "br.phoneHint": "بالصيغة الدولية، أرقام فقط، بدون +.", "br.mapHint": "الأفضل: إحداثيات دقيقة «lat,lng».", "br.activeLabel": "نشط (يظهر في الموقع)",
    "br.confirmDelete": "حذف فرع «{name}»؟",

    "inq.total": "الإجمالي {n}", "inq.branch": "الفرع", "inq.product": "المنتج", "inq.name": "الاسم", "inq.phone": "الموبايل", "inq.note": "ملاحظة", "inq.reply": "رد",
    "inq.markContacted": "تم التواصل", "inq.markClosed": "إغلاق", "inq.markSpam": "مزعج", "inq.noteBtn": "ملاحظة", "inq.notePrompt": "ملاحظة داخلية", "inq.noteSaved": "تم حفظ الملاحظة",
    "inq.marked": "تم التحويل إلى: {s}", "inq.confirmDelete": "حذف هذا الطلب نهائيًا؟",
    "st.new": "جديد", "st.contacted": "تم التواصل", "st.closed": "مغلق", "st.spam": "مزعج", "st.all": "الكل",
    "kind.product": "منتج", "kind.repair": "صيانة", "kind.general": "استفسار عام",
    "m.ask": "سؤال", "m.visit": "زيارة", "m.delivery": "توصيل", "m.store": "تسليم بالفرع", "m.pickup": "استلام وتسليم",
    "d.area": "المنطقة", "d.address": "العنوان", "d.notes": "ملاحظات", "d.device": "الجهاز", "d.brand": "الماركة", "d.model": "الموديل", "d.issue": "المشكلة", "d.time": "الميعاد",

    "set.store": "المتجر", "set.name": "اسم المتجر", "set.wa": "واتساب الرئيسي", "set.waHint": "أرقام فقط بالصيغة الدولية.", "set.email": "البريد العام",
    "set.cityEn": "المدينة (إنجليزي)", "set.cityAr": "المدينة (عربي)", "set.annEn": "شريط الإعلان (إنجليزي)", "set.annAr": "شريط الإعلان (عربي)",
    "set.annPh": "اتركه فارغًا لإخفائه", "set.fb": "رابط فيسبوك", "set.ig": "رابط إنستجرام", "set.tt": "رابط تيك توك", "set.saveBtn": "حفظ الإعدادات",
    "set.saved": "تم حفظ الإعدادات — ستظهر خلال دقيقة",

    "u.lead": "المالك يدير الإعدادات والمشرفين والحذف وسجل النشاط. المحرر يدير المنتجات والطلبات.", "u.add": "إضافة مشرف", "u.email": "البريد الإلكتروني",
    "u.role": "الصلاحية", "u.lastSignIn": "آخر دخول", "u.remove": "إزالة", "u.tempPw": "كلمة مرور مؤقتة (12 حرف أو أكثر)",
    "u.pwHint": "اطلب منه تغييرها من صفحة الحساب بعد أول دخول.", "u.owner": "مالك", "u.editor": "محرر", "u.created": "تم إنشاء المشرف. شارك كلمة المرور بشكل آمن.",
    "u.confirmRemove": "إزالة {email}؟ سيتم حذف حسابه وإلغاء صلاحيته فورًا.",

    "a.when": "الوقت", "a.who": "المستخدم", "a.action": "الإجراء", "a.entity": "العنصر", "a.details": "التفاصيل",

    "acc.change": "تغيير كلمة المرور", "acc.signedIn": "مسجل الدخول باسم {email} ({role}).", "acc.current": "كلمة المرور الحالية", "acc.new": "كلمة المرور الجديدة (12 حرف أو أكثر)",
    "acc.confirm": "تأكيد كلمة المرور الجديدة", "acc.update": "تحديث كلمة المرور", "acc.mismatch": "كلمتا المرور غير متطابقتين", "acc.changed": "تم تغيير كلمة المرور",
  },
} as const;

export type AdminKey = keyof (typeof ADMIN_MESSAGES)["en"];

/** Server error messages (English, from the API) shown to Arabic admins. */
export const ADMIN_SERVER_AR: Record<string, string> = {
  "Invalid email or password": "البريد الإلكتروني أو كلمة المرور غير صحيحة",
  "Owner only": "للمالك فقط",
  "Session revoked": "تم إلغاء الجلسة",
  "Invalid input": "بيانات غير صالحة",
  "Not found": "غير موجود",
  "Nothing to update": "لا يوجد ما يتم تحديثه",
  "You cannot remove yourself": "لا يمكنك إزالة نفسك",
  "Current password is incorrect": "كلمة المرور الحالية غير صحيحة",
  "Image must be under 8 MB": "الصورة لازم تكون أقل من 8 ميجا",
  "Not a supported image": "ملف غير مدعوم كصورة",
  "Unsupported image type": "نوع صورة غير مدعوم",
  "Max 12 images per product": "الحد الأقصى 12 صورة للمنتج",
  "Max 8 files per upload": "الحد الأقصى 8 ملفات في المرة",
  "Storage upload failed": "فشل الرفع إلى التخزين",
  "Cross-site request blocked": "تم حظر طلب من موقع آخر",
  "Too Many Requests": "طلبات كثيرة، حاول لاحقًا",
};
