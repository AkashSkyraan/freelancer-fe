import { create } from "zustand";

// THIS STORE IS TO HANDLE THE CLIENT PROFILE FORM VALUES

const initialFormValues = {
  ownerName: "",
  companyName: "",
  industryType: undefined,
  industrySize: undefined,
  website: "",
  email: "",
  phone: "",
  zip: "",
  street: "",
  city: "",
  state: "",
  country: "",
  about: "",
};

const useClientProfileStore = create((set) => ({
  formValues: initialFormValues,
  selectedCountry: "IN",
  avatarFile: null,
  avatarPreview: null,

  // These values represent the exact contact details verified successfully.
  verifiedEmail: null,
  verifiedPhone: null,

  setFormValues: (values) =>
    set((state) => ({
      formValues: { ...state.formValues, ...values },
    })),

  setSelectedCountry: (country) => set({ selectedCountry: country }),

  setAvatar: (file, preview) =>
    set({
      avatarFile: file,
      avatarPreview: preview,
    }),

  setVerifiedEmail: (email) =>
    set({
      verifiedEmail: email
        ? { email: String(email).trim().toLowerCase() }
        : null,
    }),

  setVerifiedPhone: (phn_num, c_code) =>
    set({
      verifiedPhone:
        phn_num && c_code
          ? { phn_num: String(phn_num), c_code: String(c_code) }
          : null,
    }),

  clearVerifiedEmail: () => set({ verifiedEmail: null }),

  clearVerifiedPhone: () => set({ verifiedPhone: null }),

  resetClientProfile: () =>
    set({
      formValues: { ...initialFormValues },
      selectedCountry: "IN",
      avatarFile: null,
      avatarPreview: null,
      verifiedEmail: null,
      verifiedPhone: null,
    }),
}));

export default useClientProfileStore;
