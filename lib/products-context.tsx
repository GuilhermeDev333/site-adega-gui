"use client"

import type React from "react"
import { createContext, useContext, useReducer, useEffect, type ReactNode } from "react"
import type { Product } from "./products"
import { products as initialProducts } from "./products"

interface ProductsState {
  products: Product[]
  loading: boolean
  error: string | null
}

type ProductsAction =
  | { type: "SET_LOADING"; payload: boolean }
  | { type: "SET_ERROR"; payload: string | null }
  | { type: "LOAD_PRODUCTS"; payload: Product[] }
  | { type: "ADD_PRODUCT_SUCCESS"; payload: Product }
  | { type: "UPDATE_PRODUCT_SUCCESS"; payload: Product }
  | { type: "DELETE_PRODUCT_SUCCESS"; payload: string }

const ProductsContext = createContext<{
  state: ProductsState
  dispatch: React.Dispatch<ProductsAction>
  addProductAsync: (product: Omit<Product, "id">) => Promise<void>
  updateProductAsync: (product: Product) => Promise<void>
  deleteProductAsync: (id: string) => Promise<void>
  refreshProducts: () => Promise<void>
} | null>(null)

function productsReducer(state: ProductsState, action: ProductsAction): ProductsState {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload }

    case "SET_ERROR":
      return { ...state, error: action.payload }

    case "LOAD_PRODUCTS":
      return { ...state, products: action.payload, loading: false, error: null }

    case "ADD_PRODUCT_SUCCESS":
      return {
        ...state,
        products: [action.payload, ...state.products],
        loading: false,
        error: null,
      }

    case "UPDATE_PRODUCT_SUCCESS":
      return {
        ...state,
        products: state.products.map((product) => (product.id === action.payload.id ? action.payload : product)),
        loading: false,
        error: null,
      }

    case "DELETE_PRODUCT_SUCCESS":
      return {
        ...state,
        products: state.products.filter((product) => product.id !== action.payload),
        loading: false,
        error: null,
      }

    default:
      return state
  }
}

const STORAGE_KEY = "adega-products"

function getStoredProducts(): Product[] {
  if (typeof window === "undefined") return initialProducts
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    return stored ? JSON.parse(stored) : initialProducts
  } catch {
    return initialProducts
  }
}

function saveProducts(products: Product[]): void {
  if (typeof window === "undefined") return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products))
  } catch (error) {
    console.error("Error saving products:", error)
  }
}

function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(productsReducer, {
    products: [],
    loading: true,
    error: null,
  })

  const refreshProducts = async () => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      dispatch({ type: "SET_ERROR", payload: null })
      const products = getStoredProducts()
      dispatch({ type: "LOAD_PRODUCTS", payload: products })
    } catch (error) {
      console.error("Error loading products:", error)
      dispatch({ type: "SET_ERROR", payload: "Erro ao carregar produtos" })
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const addProductAsync = async (product: Omit<Product, "id">) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      dispatch({ type: "SET_ERROR", payload: null })

      const newProduct: Product = {
        ...product,
        id: generateId(),
      }

      const updatedProducts = [newProduct, ...state.products]
      saveProducts(updatedProducts)
      dispatch({ type: "ADD_PRODUCT_SUCCESS", payload: newProduct })
    } catch (error) {
      console.error("Error adding product:", error)
      dispatch({ type: "SET_ERROR", payload: "Erro ao adicionar produto" })
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const updateProductAsync = async (product: Product) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      dispatch({ type: "SET_ERROR", payload: null })

      const updatedProducts = state.products.map((p) => (p.id === product.id ? product : p))
      saveProducts(updatedProducts)
      dispatch({ type: "UPDATE_PRODUCT_SUCCESS", payload: product })
    } catch (error) {
      console.error("Error updating product:", error)
      dispatch({ type: "SET_ERROR", payload: "Erro ao atualizar produto" })
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  const deleteProductAsync = async (id: string) => {
    try {
      dispatch({ type: "SET_LOADING", payload: true })
      dispatch({ type: "SET_ERROR", payload: null })

      const updatedProducts = state.products.filter((p) => p.id !== id)
      saveProducts(updatedProducts)
      dispatch({ type: "DELETE_PRODUCT_SUCCESS", payload: id })
    } catch (error) {
      console.error("Error deleting product:", error)
      dispatch({ type: "SET_ERROR", payload: "Erro ao excluir produto" })
      dispatch({ type: "SET_LOADING", payload: false })
    }
  }

  useEffect(() => {
    refreshProducts()
  }, [])

  return (
    <ProductsContext.Provider
      value={{
        state,
        dispatch,
        addProductAsync,
        updateProductAsync,
        deleteProductAsync,
        refreshProducts,
      }}
    >
      {children}
    </ProductsContext.Provider>
  )
}

export function useProducts() {
  const context = useContext(ProductsContext)
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider")
  }
  return context
}
