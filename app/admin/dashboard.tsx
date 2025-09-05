"use client"

import { useState } from "react"
import { Plus, Pencil, Trash2, Save, X, Snowflake, LogOut, Search, Store } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useProducts } from "@/lib/products-context"
import { useAuth } from "@/lib/auth-context"
import type { Product } from "@/lib/products"
import Image from "next/image"
import Link from "next/link"

export default function AdminDashboard() {
  const { state, addProductAsync, updateProductAsync, deleteProductAsync } = useProducts()
  const { state: authState, logout } = useAuth()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [searchTerm, setSearchTerm] = useState("")

  const [newProduct, setNewProduct] = useState<Omit<Product, "id">>({
    name: "",
    category: "vinho",
    price: 0,
    image_url: "",
    description: "",
  })

  const filteredProducts = state.products.filter(
    (product) =>
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price) {
      alert("Por favor, preencha pelo menos o nome e preço do produto.")
      return
    }

    await addProductAsync(newProduct)

    if (!state.error) {
      setNewProduct({
        name: "",
        category: "vinho",
        price: 0,
        image_url: "",
        description: "",
      })
      setIsAddDialogOpen(false)
    }
  }

  const handleDeleteProduct = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
      await deleteProductAsync(id)
    }
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct({ ...product })
  }

  const handleSaveEdit = async () => {
    if (!editingProduct) return

    await updateProductAsync(editingProduct)

    if (!state.error) {
      setEditingProduct(null)
    }
  }

  const handleCancelEdit = () => {
    setEditingProduct(null)
  }

  const updateNewProduct = (field: keyof Omit<Product, "id">, value: any) => {
    setNewProduct((prev) => ({ ...prev, [field]: value }))
  }

  const updateEditingProduct = (field: keyof Product, value: any) => {
    if (!editingProduct) return
    setEditingProduct((prev) => (prev ? { ...prev, [field]: value } : null))
  }

  const handleLogout = () => {
    logout()
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Image
                  src="/logo-abaixo-de-zero.png"
                  alt="Logo Abaixo de Zero"
                  width={150} // Ajuste a largura
                  height={30} // Ajuste a altura
                />
              </Link>
              <span className="text-muted-foreground">|</span>
              <span className="text-muted-foreground">Painel Admin</span>
              {authState.user && (
                <div className="hidden md:flex items-center gap-2">
                  <span className="text-muted-foreground">•</span>
                  <span className="text-sm text-muted-foreground truncate">{authState.user.email}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handleLogout} className="cursor-pointer">
                <LogOut className="h-4 w-4 sm:mr-2" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
              <Link href="/">
                <Button variant="outline" size="sm" className="cursor-pointer">
                  <Store className="h-4 w-4 sm:mr-2" />
                  <span className="hidden sm:inline">Voltar para Loja</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {state.error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{state.error}</AlertDescription>
          </Alert>
        )}

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie os produtos da Abaixo de Zero</p>
          </div>

          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 cursor-pointer" disabled={state.loading}>
                <Plus className="h-4 w-4" />
                Adicionar Produto
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Adicionar Novo Produto</DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nome do Produto *</Label>
                  <Input
                    id="name"
                    value={newProduct.name}
                    onChange={(e) => updateNewProduct("name", e.target.value)}
                    placeholder="Ex: Cabernet Sauvignon Reserva"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Categoria *</Label>
                  <Select value={newProduct.category} onValueChange={(value) => updateNewProduct("category", value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vinho">Vinho</SelectItem>
                      <SelectItem value="espumante">Espumante</SelectItem>
                      <SelectItem value="cerveja">Cerveja</SelectItem>
                      <SelectItem value="destilado">Destilado</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="price">Preço (R$) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={newProduct.price}
                    onChange={(e) => updateNewProduct("price", Number.parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                  />
                </div>

                <div>
                  <Label htmlFor="image_url">URL da Imagem</Label>
                  <Input
                    id="image_url"
                    value={newProduct.image_url}
                    onChange={(e) => updateNewProduct("image_url", e.target.value)}
                    placeholder="Ex: /wine-bottle.jpg ou https://..."
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={newProduct.description}
                    onChange={(e) => updateNewProduct("description", e.target.value)}
                    placeholder="Descreva as características do produto..."
                    rows={3}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="cursor-pointer">
                  Cancelar
                </Button>
                <Button onClick={handleAddProduct} disabled={state.loading} className="cursor-pointer">
                  {state.loading ? (
                    <>
                      <Snowflake className="h-4 w-4 mr-2 animate-spin" />
                      Adicionando...
                    </>
                  ) : (
                    "Adicionar Produto"
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar produtos por nome, categoria ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          {searchTerm && (
            <p className="text-sm text-muted-foreground mt-2">
              {filteredProducts.length} produto(s) encontrado(s) para "{searchTerm}"
            </p>
          )}
        </div>

        {state.loading && state.products.length === 0 ? (
          <div className="text-center py-12">
            <Snowflake className="h-8 w-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Carregando produtos...</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden">
                <CardContent className="p-4">
                  {editingProduct?.id === product.id ? (
                    <div className="flex gap-4">
                      <div className="w-16 h-16 relative flex-shrink-0">
                        <Image
                          src={product.image_url || "/placeholder.svg"}
                          alt={product.name}
                          fill
                          className="object-cover rounded"
                        />
                      </div>
                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          <Input
                            value={editingProduct.name}
                            onChange={(e) => updateEditingProduct("name", e.target.value)}
                            placeholder="Nome do produto"
                            className="text-sm"
                          />
                          <Input
                            type="number"
                            step="0.01"
                            value={editingProduct.price}
                            onChange={(e) => updateEditingProduct("price", Number.parseFloat(e.target.value) || 0)}
                            placeholder="Preço"
                            className="text-sm"
                          />
                          <Select
                            value={editingProduct.category}
                            onValueChange={(value) => updateEditingProduct("category", value)}
                          >
                            <SelectTrigger className="text-sm">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="vinho">Vinho</SelectItem>
                              <SelectItem value="espumante">Espumante</SelectItem>
                              <SelectItem value="cerveja">Cerveja</SelectItem>
                              <SelectItem value="destilado">Destilado</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Textarea
                          value={editingProduct.description}
                          onChange={(e) => updateEditingProduct("description", e.target.value)}
                          placeholder="Descrição"
                          rows={2}
                          className="text-sm"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleSaveEdit} className="text-xs cursor-pointer">
                            <Save className="h-3 w-3 mr-1" />
                            Salvar
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={handleCancelEdit}
                            className="text-xs bg-transparent cursor-pointer"
                          >
                            <X className="h-3 w-3 mr-1" />
                            Cancelar
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center gap-4">
                      <div className="w-16 h-16 relative flex-shrink-0">
                        <Image
                          src={product.image_url || "/placeholder.svg"}
                          alt={product.name}
                          fill
                          className="object-cover rounded"
                        />
                        <Badge variant="secondary" className="absolute -top-1 -right-1 text-xs capitalize">
                          {product.category}
                        </Badge>
                      </div>
                      <div className="flex-1 min-w-0 w-full sm:w-auto">
                        <h3 className="font-semibold text-sm mb-1 truncate">{product.name}</h3>
                        <p className="text-muted-foreground text-xs mb-2 line-clamp-2">{product.description}</p>
                        <span className="text-sm font-bold text-primary">
                          R$ {product.price.toFixed(2).replace(".", ",")}
                        </span>
                      </div>
                      <div className="flex gap-2 flex-shrink-0 self-end sm:self-center">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEditProduct(product)}
                          className="text-xs cursor-pointer"
                        >
                          <Pencil className="h-3 w-3 mr-1" />
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDeleteProduct(product.id)}
                          className="text-xs cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3 mr-1" />
                          Excluir
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 && !state.loading && searchTerm && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">Nenhum produto encontrado para "{searchTerm}".</p>
            <Button variant="outline" onClick={() => setSearchTerm("")}>
              Limpar Busca
            </Button>
          </div>
        )}

        {state.products.length === 0 && !state.loading && !searchTerm && (
          <div className="text-center py-12">
            <p className="text-muted-foreground text-lg mb-4">Nenhum produto cadastrado ainda.</p>
            <Button onClick={() => setIsAddDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Adicionar Primeiro Produto
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
