import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import SearchBar from "./SearchBar";
import CartModal from "./CartModal";
import LanguageSwitcher from "./LanguageSwitcher";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ShoppingCart, 
  Heart, 
  User, 
  ChevronDown, 
  LogOut,
  Settings,
  BookOpen,
  Download,
  Home,
  MessageSquare,
  PenTool
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useTranslation } from "react-i18next";

export default function Header() {
  const { user, isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data: cartItems } = useQuery({
    queryKey: ["/api/cart"],
    enabled: isAuthenticated,
  });

  const { data: wishlist } = useQuery({
    queryKey: ["/api/wishlist"],
    enabled: isAuthenticated,
  });

  const cartCount = cartItems?.length || 0;
  const wishlistCount = wishlist?.length || 0;

  return (
    <>
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16">
            {/* Logo - responsive sizing */}
            <div className="flex items-center">
              <Link href="/" className="flex items-center">
                <BookOpen className="w-6 h-6 sm:w-8 sm:h-8 text-accent-500 mr-1.5 sm:mr-2" />
                <h1 className="text-lg sm:text-2xl font-display font-bold text-primary-700">DigiLib</h1>
              </Link>
            </div>
            
            {/* Navigation items - responsive spacing */}
            <div className="flex items-center space-x-1 sm:space-x-2 lg:space-x-4">
              <SearchBar />
              <LanguageSwitcher />
              
              {isAuthenticated && (
                <div className="flex items-center space-x-1 sm:space-x-2">
                  {/* Cart button - responsive sizing */}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-8 w-8 sm:h-10 sm:w-10"
                    onClick={() => setIsCartOpen(true)}
                  >
                    <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                    {cartCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-4 w-4 sm:h-5 sm:w-5 rounded-full p-0 text-xs">
                        {cartCount}
                      </Badge>
                    )}
                  </Button>
                  
                  {/* Wishlist button - responsive sizing */}
                  <Link href="/profile">
                    <Button variant="ghost" size="icon" className="relative h-8 w-8 sm:h-10 sm:w-10">
                      <Heart className="w-4 h-4 sm:w-5 sm:h-5" />
                      {wishlistCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 h-4 w-4 sm:h-5 sm:w-5 rounded-full p-0 text-xs bg-red-500">
                          {wishlistCount}
                        </Badge>
                      )}
                    </Button>
                  </Link>
                  
                  {/* User dropdown - responsive */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-1 sm:space-x-2 h-8 sm:h-10 px-1 sm:px-3">
                        <div className="w-6 h-6 sm:w-8 sm:h-8 bg-primary-200 rounded-full flex items-center justify-center">
                          {user?.profileImageUrl ? (
                            <img 
                              src={user.profileImageUrl} 
                              alt="Profile"
                              className="w-full h-full object-cover rounded-full"
                            />
                          ) : (
                            <User className="w-4 h-4 text-primary-500" />
                          )}
                        </div>
                        <ChevronDown className="w-3 h-3 sm:w-4 sm:h-4 hidden sm:block" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuLabel className="font-normal">
                        <div className="flex flex-col space-y-1">
                          <p className="text-sm font-medium leading-none truncate">
                            {user?.firstName || user?.email}
                          </p>
                          <p className="text-xs leading-none text-muted-foreground truncate">
                            {user?.email}
                          </p>
                        </div>
                      </DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/" className="flex items-center">
                          <Home className="w-4 h-4 mr-2" />
                          {t('navigation.home')}
                        </Link>
                      </DropdownMenuItem>
                      {user?.isAuthor && (
                        <DropdownMenuItem asChild>
                          <Link href="/author-portal" className="flex items-center">
                            <PenTool className="w-4 h-4 mr-2" />
                            Author Portal
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                        <Link href="/profile" className="flex items-center">
                          <User className="w-4 h-4 mr-2" />
                          {t('navigation.profile')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/discussions" className="flex items-center">
                          <MessageSquare className="w-4 h-4 mr-2" />
                          {t('navigation.discussions')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/downloads" className="flex items-center">
                          <Download className="w-4 h-4 mr-2" />
                          {t('navigation.downloads')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/checkout" className="flex items-center">
                          <ShoppingCart className="w-4 h-4 mr-2" />
                          {t('navigation.checkout')}
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem 
                        onClick={async () => {
                          try {
                            await fetch("/api/logout", { method: "POST" });
                            window.location.href = "/auth";
                          } catch (error) {
                            console.error("Logout failed:", error);
                            window.location.href = "/api/logout";
                          }
                        }}
                        className="text-red-600"
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        {t('navigation.logout')}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )}
              
              {!isAuthenticated && (
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  className="bg-accent-500 hover:bg-accent-600"
                >
                  {t('buttons.signIn')}
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>
      
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
