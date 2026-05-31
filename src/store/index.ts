import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';

const loadCartState = () => {
  try {
    const serialized = localStorage.getItem('cartState');
    if (serialized === null) return undefined;
    return { cart: JSON.parse(serialized) };
  } catch {
    return undefined;
  }
};

const saveCartState = (state: { cart: { items: unknown[]; isOpen: boolean } }) => {
  try {
    const serialized = JSON.stringify(state.cart);
    localStorage.setItem('cartState', serialized);
  } catch {
    // ignore write errors
  }
};

export const store = configureStore({
  reducer: {
    cart: cartReducer,
  },
  preloadedState: loadCartState(),
});

store.subscribe(() => {
  saveCartState(store.getState());
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
