"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface FavoritesState {
  favorites: string[];
  toggleFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  getFavorites: () => string[];
  getCount: () => number;
}

export const useFavorites = create<FavoritesState>()(
  persist(
    (set, get) => ({
      favorites: [],
      toggleFavorite: (id: string) => {
        set((state) => {
          const exists = state.favorites.includes(id);
          return {
            favorites: exists
              ? state.favorites.filter((f) => f !== id)
              : [...state.favorites, id],
          };
        });
      },
      isFavorite: (id: string) => {
        return get().favorites.includes(id);
      },
      getFavorites: () => {
        return get().favorites;
      },
      getCount: () => {
        return get().favorites.length;
      },
    }),
    {
      name: "mirtech-favorites",
    }
  )
);
