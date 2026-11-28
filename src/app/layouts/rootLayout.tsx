import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/toast";
import { AuthProvider } from "@/shared/context/authContext";

export function RootLayout() {
  return (
    <Toaster>
      <AuthProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Outlet />
        </div>
      </AuthProvider>
    </Toaster>
  );
}
