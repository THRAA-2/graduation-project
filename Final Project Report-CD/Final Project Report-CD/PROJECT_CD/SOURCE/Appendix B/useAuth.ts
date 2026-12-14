import { useQuery } from "@tanstack/react-query";

// Hook to check if user is logged in
export function useAuth() {
  // Get user data from API
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user"],
    retry: false, // Don't retry if user is not logged in
  });

  return {
    user, // User data if logged in
    isLoading, // True while checking login status
    isAuthenticated: !!user, // True if user exists (logged in)
  };
}
