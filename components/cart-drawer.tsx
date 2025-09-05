"use client"

import { useState } from "react"
import { Minus, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet"
import { useCart } from "@/lib/cart-context"
import Image from "next/image"

interface CartDrawerProps {
  isOpen: boolean
  onClose: () => void
}

interface CustomerInfo {
  name: string
  phone: string
  address: string
  city: string
  zipCode: string
  notes: string
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { state, dispatch } = useCart()
  const [deliveryOption, setDeliveryOption] = useState<"pickup" | "delivery">("pickup")
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    name: "",
    phone: "",
    address: "",
    city: "",
    zipCode: "",
    notes: "",
  })
  const [errors, setErrors] = useState<Partial<Record<keyof CustomerInfo, string>>>({})

  const deliveryFee = deliveryOption === "delivery" ? 10.0 : 0
  const finalTotal = state.total + deliveryFee

  const updateQuantity = (id: string, quantity: number) => {
    dispatch({ type: "UPDATE_QUANTITY", payload: { id, quantity } })
  }

  const removeItem = (id: string) => {
    dispatch({ type: "REMOVE_ITEM", payload: id })
  }

  const handleInputChange = (field: keyof CustomerInfo, value: string) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }))
  }

  const generateWhatsAppMessage = () => {
    let message = `🍷 *PEDIDO ABAIXO DE ZERO* 🍷\n\n`
    message += `👤 *Dados do Cliente:*\n`
    message += `Nome: ${customerInfo.name}\n`
    message += `Telefone: ${customerInfo.phone}\n\n`

    message += `📦 *Itens do Pedido:*\n`
    state.items.forEach((item) => {
      message += `• ${item.name} - ${item.quantity}x - R$ ${(item.price * item.quantity).toFixed(2).replace(".", ",")}\n`
    })

    message += `\n💰 *Resumo do Pedido:*\n`
    message += `Subtotal: R$ ${state.total.toFixed(2).replace(".", ",")}\n`

    if (deliveryOption === "delivery") {
      message += `Taxa de Delivery: R$ ${deliveryFee.toFixed(2).replace(".", ",")}\n`
      message += `\n📍 *Endereço de Entrega:*\n`
      message += `${customerInfo.address}\n`
      message += `${customerInfo.city} - CEP: ${customerInfo.zipCode}\n`
    } else {
      message += `🏪 *Retirada na Loja*\n`
    }

    message += `\n*TOTAL: R$ ${finalTotal.toFixed(2).replace(".", ",")}*\n`

    if (customerInfo.notes) {
      message += `\n📝 *Observações:*\n${customerInfo.notes}`
    }

    return encodeURIComponent(message)
  }

  const validateForm = () => {
    const newErrors: Partial<Record<keyof CustomerInfo, string>> = {}
    if (!customerInfo.name.trim()) {
      newErrors.name = "O nome é obrigatório."
    }
    if (!customerInfo.phone.trim()) {
      newErrors.phone = "O telefone é obrigatório."
    }
    if (deliveryOption === "delivery") {
      if (!customerInfo.address.trim()) newErrors.address = "O endereço é obrigatório."
      if (!customerInfo.city.trim()) newErrors.city = "A cidade é obrigatória."
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleFinishOrder = () => {
    const isFormValid = validateForm()
    if (!isFormValid) {
      return
    }

    const whatsappMessage = generateWhatsAppMessage()
    const whatsappNumber = "5517991957144" // Substitua pelo número real
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`

    window.open(whatsappUrl, "_blank")
    dispatch({ type: "CLEAR_CART" })
    onClose()
  }

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full max-w-2xl flex flex-col" side="right">
        <SheetHeader className="p-6 pb-0">
          <SheetTitle className="text-xl font-serif font-semibold">Carrinho</SheetTitle>
          {state.items.length > 0 && <SheetDescription>Revise seus itens antes de finalizar o pedido.</SheetDescription>}
        </SheetHeader>

        {state.items.length === 0 ? (
          <div className="flex flex-1 items-center justify-center">
            <p className="text-muted-foreground text-center py-8">Seu carrinho está vazio</p>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Cart Items */}
            <div className="space-y-4">
              {state.items.map((item) => (
                <div key={item.id} className="flex items-center space-x-3 p-3 border border-border rounded-lg">
                  <Image
                    src={item.image_url || "/placeholder.svg"}
                    alt={item.name}
                    width={60}
                    height={80}
                    className="object-cover rounded"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm truncate">{item.name}</h4>
                    <p className="text-primary font-semibold">R$ {item.price.toFixed(2).replace(".", ",")}</p>
                    <div className="flex items-center space-x-2 mt-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="h-6 w-6 p-0 cursor-pointer"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-6 w-6 p-0 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeItem(item.id)}
                        className="h-6 w-6 p-0 text-destructive hover:bg-transparent hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Delivery Options */}
            <div>
              <Label className="text-base font-medium mb-3 block">Opção de Entrega</Label>
              <RadioGroup
                value={deliveryOption}
                onValueChange={(value: "pickup" | "delivery") => setDeliveryOption(value)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pickup" id="pickup" />
                  <Label htmlFor="pickup" className="cursor-pointer">Retirar na Loja (Grátis)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="delivery" id="delivery" />
                  <Label htmlFor="delivery" className="cursor-pointer">Delivery (+R$ 10,00)</Label>
                </div>
              </RadioGroup>
            </div>

            {/* Customer Information */}
            <div className="space-y-4">
              <h3 className="font-medium">Informações do Cliente</h3>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <Label htmlFor="name">Nome *</Label>
                  <Input
                    id="name"
                    value={customerInfo.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    placeholder="Seu nome completo"
                    aria-invalid={!!errors.name}
                  />
                  {errors.name && <p className="text-sm text-destructive mt-1">{errors.name}</p>}
                </div>

                <div>
                  <Label htmlFor="phone">Telefone *</Label>
                  <Input
                    id="phone"
                    value={customerInfo.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    placeholder="(17) 99195-7144"
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone && <p className="text-sm text-destructive mt-1">{errors.phone}</p>}
                </div>

                {deliveryOption === "delivery" && (
                  <>
                    <div>
                      <Label htmlFor="address">Endereço *</Label>
                      <Input
                        id="address"
                        value={customerInfo.address}
                        onChange={(e) => handleInputChange("address", e.target.value)}
                        placeholder="Rua, número, complemento"
                        aria-invalid={!!errors.address}
                      />
                      {errors.address && <p className="text-sm text-destructive mt-1">{errors.address}</p>}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="city">Cidade *</Label>
                        <Input
                          id="city"
                          value={customerInfo.city}
                          onChange={(e) => handleInputChange("city", e.target.value)}
                          placeholder="Cidade"
                          aria-invalid={!!errors.city}
                        />
                        {errors.city && <p className="text-sm text-destructive mt-1">{errors.city}</p>}
                      </div>
                      <div>
                        <Label htmlFor="zipCode">CEP</Label>
                        <Input
                          id="zipCode"
                          value={customerInfo.zipCode}
                          onChange={(e) => handleInputChange("zipCode", e.target.value)}
                          placeholder="00000-000"
                        />
                      </div>
                    </div>
                  </>
                )}

                <div>
                  <Label htmlFor="notes">Observações</Label>
                  <Textarea
                    id="notes"
                    value={customerInfo.notes}
                    onChange={(e) => handleInputChange("notes", e.target.value)}
                    placeholder="Observações sobre o pedido..."
                    rows={3}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {state.items.length > 0 && (
          <SheetFooter className="p-6 pt-0">
            <div className="w-full space-y-4">
              {/* Order Summary */}
              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {state.total.toFixed(2).replace(".", ",")}</span>
                </div>
                {deliveryOption === "delivery" && (
                  <div className="flex justify-between">
                    <span>Taxa de Delivery:</span>
                    <span>R$ {deliveryFee.toFixed(2).replace(".", ",")}</span>
                  </div>
                )}
                <div className="flex justify-between font-semibold text-lg border-t border-border pt-2">
                  <span>Total:</span>
                  <span className="text-primary">R$ {finalTotal.toFixed(2).replace(".", ",")}</span>
                </div>
              </div>

              {/* Finish Order Button */}
              <Button onClick={handleFinishOrder} className="w-full cursor-pointer" size="lg">
                Finalizar Pedido via WhatsApp
              </Button>
            </div>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}
