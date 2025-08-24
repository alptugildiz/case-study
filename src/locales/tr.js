export default {
  brand: { name: "ING" },
  nav: { employees: "Çalışanlar", addNew: "Yeni Ekle", language: "Dil" },
  employees: {
    title: "Çalışan Listesi",
    add: "Yeni Ekle",
    edit: "Düzenle",
    delete: "Sil",
    searchPlaceholder: "Çalışanlarda ara...",
    viewModeList: "Liste",
    viewModeTable: "Tablo",
    actions: "İşlemler",
    pagination: { prev: "Önceki", next: "Sonraki" }
  },
  form: {
    titleAdd: "Çalışan Ekle",
    titleEdit: "Çalışan Düzenle",
    firstName: "Ad",
    lastName: "Soyad",
    dateOfEmployment: "İşe Başlama Tarihi",
    dateOfBirth: "Doğum Tarihi",
    phone: "Telefon",
    email: "E-posta",
    department: "Departman",
    position: "Pozisyon",
    save: "Kaydet",
    cancel: "İptal",
    placeholders: {
      select: "Seçiniz"
    },
    validations: {
      required: "Bu alan zorunludur",
      email: "Geçerli bir e-posta girin",
      phone: "Geçerli bir telefon girin",
      unique: "Bu kayıt zaten mevcut",
      minAge18: "En az 18 yaşında olmalısınız.",
      afterBirth: "İşe giriş, doğum tarihinden sonra olmalı.",
      noFuture: "Gelecek bir tarih seçemezsiniz."
    }
  },
  confirm: {
    titleGeneric: "Emin misiniz?",
    bodyGeneric: "Lütfen işlemi onaylayın.",
    proceed: "Devam",
    cancel: "İptal",

    deleteTitle: "Çalışan silinsin mi?",
    deleteText: "Seçili çalışan kaydı silinecek.",
    updateTitle: "Güncellemeyi Onayla",
    updateText: "Bu çalışanın bilgilerini güncellemek üzeresiniz.",

    // discard (unsaved changes)
    discardTitle: "Sayfadan ayrılsın mı?",
    discardText: "Değişiklikler kaybolacak. Emin misiniz?",
    leave: "Ayrıl",
    stay: "Kal"
  },
  enums: {
    departments: { analytics: "Analytics", tech: "Tech" },
    positions: { junior: "Junior", medior: "Medior", senior: "Senior" }
  }
};
