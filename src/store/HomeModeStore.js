import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

// THIS STORE IS TO MAINTAIN WHETHER THE HOME MODE IS FOR CLIENT OR FREELANCER

const useHomeModeStore = create(
  persist(
    (set) => ({
      homeMode: "freelancer",

      setHomeMode: (mode) => set({ homeMode: mode }),
    }),
    {
      name: "home-mode-storage",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);

export default useHomeModeStore;
