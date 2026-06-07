import { Outlet } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600">PMS</h1>
          <p className="mt-1 text-sm text-gray-500">Project Management System</p>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
