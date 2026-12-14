import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Auth from "@/pages/auth";
import Home from "@/pages/home";
import BookDetail from "@/pages/book-detail";
import BookDiscussion from "@/pages/book-discussion";
import AuthorPortal from "@/pages/author-portal";
import Profile from "@/pages/profile";
import Discussions from "@/pages/discussions";
import Downloads from "@/pages/downloads";
import Checkout from "@/pages/checkout";
import SearchPage from "@/pages/search";
import FollowingActivity from "@/pages/following";
// Main router component - shows different pages based on login status
function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Switch>
        {/* Show these pages when user is NOT logged in */}
        {isLoading || !isAuthenticated ? (
          <>
            <Route path="/" component={Landing} />
            <Route path="/auth" component={Auth} />
          </>
        ) : (
          /* Show these pages when user IS logged in */
          <>
            <Route path="/" component={Home} />
            <Route path="/search" component={SearchPage} />
            <Route path="/books/:id" component={BookDetail} />
            <Route path="/books/:id/discussions" component={BookDiscussion} />
            <Route path="/author-portal" component={AuthorPortal} />
            <Route path="/profile" component={Profile} />
            <Route path="/following" component={FollowingActivity} />
            <Route path="/discussions" component={Discussions} />
            <Route path="/downloads" component={Downloads} />
            <Route path="/checkout" component={Checkout} />
          </>
        )}
        {/* Show 404 page for unknown routes */}
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

// Main App component - wraps everything with providers
function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
