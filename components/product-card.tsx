"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Product } from "@/lib/products"
import { useCart } from "@/lib/cart-context"
import { ShoppingCart } from "lucide-react"

interface ProductCardProps {
  product: Product
}

export function ProductCard({ product }: ProductCardProps) {
  const { dispatch } = useCart()

  const handleAddToCart = () => {
    dispatch({ type: "ADD_ITEM", payload: product })
  }

  return (
    <Card className="group hover:shadow-lg transition-all duration-300 overflow-hidden">
      <div className="relative aspect-[4/5] overflow-hidden">
        <Image
          src={product.image_url || "/placeholder.svg"}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <Badge variant="secondary" className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-xs capitalize">
          {product.category}
        </Badge>
      </div>

      <CardContent className="p-3">
        <h3 className="font-serif font-semibold text-base mb-1 text-balance line-clamp-2">{product.name}</h3>
        <p className="text-muted-foreground text-xs mb-2 line-clamp-2">{product.description}</p>
        <div className="flex items-center justify-between">
          <span className="text-xl font-bold text-primary font-serif">
            R$ {product.price.toFixed(2).replace(".", ",")}
          </span>
        </div>
      </CardContent>

      <CardFooter className="p-3 pt-0">
        <Button onClick={handleAddToCart} className="w-full text-xs cursor-pointer" size="sm">
          <ShoppingCart className="h-3 w-3 mr-1" />
          Adicionar
        </Button>
      </CardFooter>
    </Card>
  )
}
