'use client';

/**
 * =============================================================================
 * ROLE SWITCHER COMPONENT - Chuyển đổi role để demo
 * =============================================================================
 */

import { useAuth } from '@/casl';
import { Role } from '@/casl/types';

const roles: { role: Role; label: string; description: string; color: string }[] = [
  {
    role: 'admin',
    label: 'Admin',
    description: 'Toàn quyền quản lý',
    color: 'bg-red-500 hover:bg-red-600',
  },
  {
    role: 'operator',
    label: 'Operator',
    description: 'Kiểm duyệt & cài đặt',
    color: 'bg-yellow-500 hover:bg-yellow-600',
  },
  {
    role: 'user',
    label: 'User',
    description: 'Quyền cơ bản',
    color: 'bg-blue-500 hover:bg-blue-600',
  },
];

export function RoleSwitcher() {
  const { user, switchRole, logout } = useAuth();

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h3 className="text-white font-semibold mb-3">🔐 Chọn Role để Demo</h3>

      {/* Hiển thị user hiện tại */}
      <div className="mb-4 p-3 bg-gray-700 rounded">
        <p className="text-gray-300 text-sm">Đang đăng nhập:</p>
        <p className="text-white font-medium">
          {user ? `${user.name} (${user.role})` : 'Guest (chưa đăng nhập)'}
        </p>
      </div>

      {/* Buttons chuyển role */}
      <div className="space-y-2">
        {roles.map(({ role, label, description, color }) => (
          <button
            key={role}
            onClick={() => switchRole(role)}
            className={`w-full text-left p-3 rounded text-white transition-colors ${
              user?.role === role ? 'ring-2 ring-white' : ''
            } ${color}`}
          >
            <div className="font-medium">{label}</div>
            <div className="text-sm opacity-80">{description}</div>
          </button>
        ))}

        {/* Logout button */}
        <button
          onClick={logout}
          className="w-full p-3 rounded bg-gray-600 hover:bg-gray-500 text-white transition-colors mt-4"
        >
          Đăng xuất (Guest)
        </button>
      </div>
    </div>
  );
}
