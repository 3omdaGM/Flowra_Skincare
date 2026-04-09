import { create } from 'zustand'

const useUiStore = create((set) => ({
  loading: false,
  toasts: [],
  modalOpen: false,
  modalContent: null,

  setLoading: (loading) => set({ loading }),

  addToast: (message, type = 'success') => {
    const id = Date.now()
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }))
    setTimeout(() => {
      set((state) => ({
        toasts: state.toasts.filter((t) => t.id !== id),
      }))
    }, 4000)
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }))
  },

  openModal: (content) => set({ modalOpen: true, modalContent: content }),

  closeModal: () => set({ modalOpen: false, modalContent: null }),
}))

export default useUiStore