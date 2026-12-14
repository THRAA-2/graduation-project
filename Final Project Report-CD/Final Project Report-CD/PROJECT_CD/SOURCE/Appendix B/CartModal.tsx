import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, Trash2, ShoppingCart, Gift, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useState } from "react";

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartModal({ isOpen, onClose }: CartModalProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [location, setLocation] = useLocation();
  const [giftMessages, setGiftMessages] = useState<Record<string, string>>({});

  const { data: cartItems, isLoading } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated && isOpen,
  });

  const { data: books } = useQuery({
    queryKey: ["/api/books"],
    enabled: isAuthenticated && isOpen,
  });

  const updateCartMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      await apiRequest("PUT", `/api/cart/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update cart item",
        variant: "destructive",
      });
    },
  });

  const removeFromCartMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/cart/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Item removed from cart",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove item from cart",
        variant: "destructive",
      });
    },
  });

  const clearCartMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("DELETE", "/api/cart");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({
        title: "Success",
        description: "Cart cleared successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to clear cart",
        variant: "destructive",
      });
    },
  });

  const handleUpdateCartItem = (id: string, field: string, value: any) => {
    updateCartMutation.mutate({
      id,
      data: { [field]: value },
    });
  };

  const handleGiftMessageChange = (itemId: string, message: string) => {
    setGiftMessages((prev) => ({ ...prev, [itemId]: message }));
    updateCartMutation.mutate({
      id: itemId,
      data: { giftMessage: message },
    });
  };

  const calculateTotal = () => {
    if (!cartItems || !books) return "0.00";

    let total = 0;
    cartItems.forEach((item: any) => {
      const book = books.find((b: any) => b.id === item.bookId);
      if (book) {
        const basePrice = parseFloat(book.price || "0");
                  const itemPrice =
            item.purchaseType === "borrow" ? basePrice * 0.3 : basePrice;
          const giftWrapPrice = item.isGiftWrap ? 11.20 : 0;
          total += (itemPrice + giftWrapPrice) * item.quantity;
      }
    });

    return total.toFixed(2);
  };

  const handleCheckout = () => {
    if (!cartItems || cartItems.length === 0) return;

    // Close the cart modal
    onClose();

    // Navigate to checkout page
    setLocation("/checkout");
  };

  const getBookForCartItem = (cartItem: any) => {
    return books?.find((book: any) => book.id === cartItem.bookId);
  };

  if (!isAuthenticated) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center text-2xl font-display font-bold text-primary-700">
            <ShoppingCart className="w-6 h-6 mr-2" />
            Shopping Cart
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-500 mx-auto"></div>
            <p className="mt-4 text-primary-600">Loading cart...</p>
          </div>
        ) : !cartItems || cartItems.length === 0 ? (
          <div className="text-center py-12">
            <ShoppingCart className="w-16 h-16 text-primary-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-primary-700 mb-2">
              Your cart is empty
            </h3>
            <p className="text-primary-600">Add some books to get started!</p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4">
              {cartItems.map((item: any) => {
                const book = getBookForCartItem(item);
                if (!book) return null;

                const basePrice = parseFloat(book.price || "0");
                                  const itemPrice =
                    item.purchaseType === "borrow" ? basePrice * 0.3 : basePrice;
                  const giftWrapPrice = item.isGiftWrap ? 11.20 : 0;
                  const totalItemPrice =
                    (itemPrice + giftWrapPrice) * item.quantity;

                return (
                  <div
                    key={item.id}
                    className="flex items-start space-x-4 p-4 border border-primary-200 rounded-lg"
                  >
                    <div className="w-16 h-20 bg-primary-200 rounded flex items-center justify-center flex-shrink-0">
                      {book.coverImageUrl ? (
                        <img
                          src={book.coverImageUrl}
                          alt={book.title}
                          className="w-full h-full object-cover rounded"
                        />
                      ) : (
                        <BookOpen className="w-6 h-6 text-primary-500" />
                      )}
                    </div>

                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="font-semibold text-primary-700">
                          {book.title}
                        </h3>
                        <p className="text-sm text-primary-500">
                          {book.author}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-3">
                          <div>
                            <label className="text-sm font-medium text-primary-700 mb-2 block">
                              Purchase Type
                            </label>
                            <Select
                              value={item.purchaseType}
                              onValueChange={(value) =>
                                handleUpdateCartItem(
                                  item.id,
                                  "purchaseType",
                                  value
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="buy">
                                  Purchase - {basePrice.toFixed(2)} SAR
                                </SelectItem>
                                <SelectItem value="borrow">
                                  Borrow - {(basePrice * 0.3).toFixed(2)} SAR
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          {item.purchaseType === "borrow" && (
                            <div>
                              <label className="text-sm font-medium text-primary-700 mb-2 block">
                                <Clock className="w-4 h-4 inline mr-1" />
                                Borrow Duration
                              </label>
                              <Select
                                value={item.borrowDuration || "1-week"}
                                onValueChange={(value) =>
                                  handleUpdateCartItem(
                                    item.id,
                                    "borrowDuration",
                                    value
                                  )
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1-week">1 week</SelectItem>
                                  <SelectItem value="2-weeks">
                                    2 weeks
                                  </SelectItem>
                                  <SelectItem value="1-month">
                                    1 month
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
                          <div>
                            <label className="text-sm font-medium text-primary-700 mb-2 block">
                              Quantity
                            </label>
                            <Select
                              value={item.quantity.toString()}
                              onValueChange={(value) =>
                                handleUpdateCartItem(
                                  item.id,
                                  "quantity",
                                  parseInt(value)
                                )
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="1">1</SelectItem>
                                <SelectItem value="2">2</SelectItem>
                                <SelectItem value="3">3</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>

                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id={`gift-${item.id}`}
                              checked={item.isGiftWrap}
                              onCheckedChange={(checked) =>
                                handleUpdateCartItem(
                                  item.id,
                                  "isGiftWrap",
                                  checked
                                )
                              }
                            />
                            <label
                              htmlFor={`gift-${item.id}`}
                              className="text-sm text-primary-700 flex items-center"
                            >
                              <Gift className="w-4 h-4 mr-1" />
                              Gift wrap (+11.20 SAR)
                            </label>
                          </div>
                        </div>
                      </div>

                      {item.isGiftWrap && (
                        <div>
                          <label className="text-sm font-medium text-primary-700 mb-2 block">
                            Gift Message
                          </label>
                          <Textarea
                            placeholder="Enter your gift message..."
                            value={
                              giftMessages[item.id] || item.giftMessage || ""
                            }
                            onChange={(e) =>
                              handleGiftMessageChange(item.id, e.target.value)
                            }
                            className="resize-none"
                            rows={2}
                          />
                        </div>
                      )}
                    </div>

                    <div className="text-right flex-shrink-0">
                      <p className="font-semibold text-primary-700 mb-2">
                        {totalItemPrice.toFixed(2)} SAR
                      </p>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeFromCartMutation.mutate(item.id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator />

            <div className="flex justify-between items-center">
              <div className="space-x-2">
                <Button
                  variant="outline"
                  onClick={() => clearCartMutation.mutate()}
                  disabled={clearCartMutation.isPending}
                >
                  Clear Cart
                </Button>
              </div>

              <div className="text-right">
                <div className="text-lg font-semibold text-primary-700 mb-4">
                  Total: {calculateTotal()} SAR
                </div>
                <Button
                  onClick={handleCheckout}
                  className="bg-accent-500 hover:bg-accent-600 text-white px-8 py-3"
                >
                  Proceed to Checkout
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
