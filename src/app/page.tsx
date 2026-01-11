'use client';

/**
 * =============================================================================
 * MAIN PAGE - Trang demo CASL phân quyền
 * =============================================================================
 */

import { RoleSwitcher } from '@/components/RoleSwitcher';
import { PermissionDemo } from '@/components/PermissionDemo';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-8">
        <div className="container mx-auto px-4">
          <h1 className="text-3xl font-bold mb-2">
            CASL + Next.js - Huong dan Phan quyen
          </h1>
          <p className="text-blue-100">
            Demo cach su dung thu vien CASL de phan quyen cho Admin, Operator, User
          </p>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar - Role Switcher */}
          <aside className="lg:col-span-1">
            <div className="sticky top-4">
              <RoleSwitcher />

              {/* Quick Guide */}
              <div className="mt-6 bg-gray-800 p-4 rounded-lg">
                <h3 className="text-white font-semibold mb-3">CASL Basics</h3>
                <ul className="text-gray-300 text-sm space-y-2">
                  <li>
                    <strong className="text-blue-400">can()</strong>: Cho phep action
                  </li>
                  <li>
                    <strong className="text-red-400">cannot()</strong>: Cam action
                  </li>
                  <li>
                    <strong className="text-yellow-400">manage</strong>: Tat ca actions
                  </li>
                  <li>
                    <strong className="text-green-400">all</strong>: Tat ca subjects
                  </li>
                </ul>
              </div>
            </div>
          </aside>

          {/* Main content area */}
          <div className="lg:col-span-3">
            <PermissionDemo />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-400 py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>CASL Documentation: <a href="https://casl.js.org" className="text-blue-400 hover:underline">https://casl.js.org</a></p>
        </div>
      </footer>
    </div>
  );
}
