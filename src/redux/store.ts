/* eslint-disable no-unused-vars */
import { configureStore } from "@reduxjs/toolkit";
import {
  FLUSH,
  PAUSE,
  PERSIST,
  persistReducer,
  persistStore,
  PURGE,
  REGISTER,
  REHYDRATE,
} from "redux-persist";
import authSlice from "../redux/features/authSlice";
import cartSlice from "../redux/features/cart.slice";
import rateSlice from "../redux/features/rateSlice";
import draftSlice, { setDrafts } from "../redux/features/draft.slice";
import createWebStorage from "redux-persist/lib/storage/createWebStorage";
import { baseApi } from "./api/baseApi";

const createNoopStorage = () => {
  return {
    // @ts-expect-error: Ignoring TypeScript error due to inferred 'any' type for 'values' which is handled in the form submit logic
    getItem(_key) {
      console.log(_key);
      return Promise.resolve(null);
    },
    // @ts-expect-error: Ignoring TypeScript error due to inferred 'any' type for 'values' which is handled in the form submit logic
    setItem(_key, value) {
      console.log(_key);
      return Promise.resolve(value);
    },
    // @ts-expect-error: Ignoring TypeScript error due to inferred 'any' type for 'values' which is handled in the form submit logic
    removeItem(_key) {
      console.log(_key);
      return Promise.resolve();
    },
  };
};

const storage =
  typeof window === "undefined"
    ? createNoopStorage()
    : createWebStorage("local");

const persistConfig = {
  key: "auth",
  storage,
};

const ratePersistConfig = {
  key: "rate",
  storage,
};

const draftPersistConfig = {
  key: "drafts",
  storage,
};

const persistedAuthReducer = persistReducer(persistConfig, authSlice);
// const persistedCartReducer = persistReducer(persistConfig, cartSlice);

const persistedRateReducer = persistReducer(
  ratePersistConfig,
  rateSlice
);

const persistedDraftReducer = persistReducer(draftPersistConfig, draftSlice);

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    auth: persistedAuthReducer,
    cart: cartSlice,
    rate: persistedRateReducer,
    drafts: persistedDraftReducer
  },
  middleware: (getDefaultMiddlewares) =>
    getDefaultMiddlewares({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(baseApi.middleware),
});

// Infer the `RootState` and `AppDispatch` types from the store itself
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
export const persistor = persistStore(store);

// Each tab writes its whole drafts list, so take over changes from other tabs;
// otherwise saving here would remove a draft that was saved there.
if (typeof window !== "undefined") {
  window.addEventListener("storage", (event) => {
    if (event.key !== `persist:${draftPersistConfig.key}` || !event.newValue) return;
    try {
      store.dispatch(setDrafts(JSON.parse(JSON.parse(event.newValue).items)));
    } catch {
      // unreadable value: keep the drafts of this tab
    }
  });
}
