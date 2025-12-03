import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from '@/features/auth/AuthContext'
import { Login } from '@/features/auth/Login'
import { MainLayout } from '@/app/layout/MainLayout'
import { Dashboard } from '@/features/dashboard/Dashboard'
import { MerchantList, MerchantDetail } from '@/features/merchants'
import { TicketList } from '@/features/tickets'
import { TaskList } from '@/features/tasks'
import { TooltipProvider } from '@/shared/components/ui/tooltip'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <TooltipProvider>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected routes */}
              <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/merchants" element={<MerchantList />} />
                <Route path="/merchants/:merchantId" element={<MerchantDetail />} />
                <Route path="/tickets" element={<TicketList />} />
                <Route path="/tasks" element={<TaskList />} />
              </Route>

              {/* Catch all - redirect to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </TooltipProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
