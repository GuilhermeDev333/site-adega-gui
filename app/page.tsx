"use client"

import { useState, useMemo } from "react"
import { Header } from "@/components/header"
import { ProductCard } from "@/components/product-card"
import { SearchFilter } from "@/components/search-filter"
import { useProducts } from "@/lib/products-context"
import { CartProvider } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export default function HomePage() {
  const { state } = useProducts()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")

  const productTypes = [
    { value: "all", label: "Todas" },
    { value: "vinho", label: "Vinhos" },
    { value: "espumante", label: "Espumantes" },
    { value: "cerveja", label: "Cervejas" },
    { value: "destilado", label: "Destilados" },
  ]

  const filteredProducts = useMemo(() => {
    return state.products.filter((product) => {
      const matchesSearch =
        searchTerm === "" ||
        product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(searchTerm.toLowerCase())

      const matchesType = selectedCategory === "all" || product.category === selectedCategory

      return matchesSearch && matchesType
    })
  }, [state.products, searchTerm, selectedCategory])

  const hasActiveFilters = searchTerm !== "" || selectedCategory !== "all"

  return (
    <CartProvider>
      <div className="min-h-screen bg-background">
        <Header />

        <main className="container mx-auto px-4 py-8">
          <section id="produtos" className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl font-bold mb-4 text-balance">Nossos Produtos</h2>
              <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
                Bebidas selecionadas com qualidade premium para todos os momentos.
              </p>
            </div>

            <div className="mb-10 flex flex-wrap items-center justify-center gap-3" aria-label="Filtros de categoria">
              {productTypes.map((type) => (
                <Button
                  key={type.value}
                  variant={selectedCategory === type.value ? "default" : "outline"}
                  onClick={() => setSelectedCategory(type.value)}
                  className="cursor-pointer rounded-full px-5 py-2 text-sm font-medium transition-colors"
                >
                  {type.label}
                </Button>
              ))}
            </div>

            {/* Controls Section */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="w-full sm:max-w-xs">
                  <SearchFilter searchTerm={searchTerm} onSearchChange={setSearchTerm} />
                </div>
                <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
                  <p className="text-muted-foreground text-sm shrink-0">
                    {filteredProducts.length}{" "}
                    {filteredProducts.length === 1 ? "produto encontrado" : "produtos encontrados"}
                  </p>
                  {hasActiveFilters && (
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSearchTerm("")
                        setSelectedCategory("all")
                      }}
                      className="text-muted-foreground cursor-pointer shrink-0"
                    >
                      Limpar Filtros
                    </Button>
                  )}
                </div>
              </div>

              {hasActiveFilters && (
                <div className="flex flex-wrap gap-2">
                  {searchTerm && <Badge variant="secondary">Busca: "{searchTerm}"</Badge>}
                  {selectedCategory !== "all" && (
                    <Badge variant="secondary">{productTypes.find((t) => t.value === selectedCategory)?.label}</Badge>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)
              ) : (
                <div className="col-span-full text-center py-12">
                  <p className="text-muted-foreground text-lg">
                    Nenhum produto encontrado com os filtros selecionados.
                  </p>
                  <p className="text-muted-foreground text-sm mt-2">Tente ajustar os filtros ou limpar a busca.</p>
                </div>
              )}
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-muted mt-16 py-8">
          <div className="container mx-auto px-4 text-center">
            <p className="text-muted-foreground">© 2025 Abaixo de Zero. Todos os direitos reservados.</p>
            <p className="text-muted-foreground text-sm mt-2">
              Beba com moderação. Venda proibida para menores de 18 anos.
            </p>
          </div>
        </footer>
      </div>
    </CartProvider>
  )
}
