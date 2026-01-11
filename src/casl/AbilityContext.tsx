'use client';

/**
 * =============================================================================
 * ABILITY CONTEXT - Cung cấp ability cho toàn bộ React app
 * =============================================================================
 *
 * GIẢI THÍCH:
 * -----------
 * @casl/react cung cấp createContextualCan - tạo component Can đã kết nối với context
 * Điều này cho phép:
 * 1. Sử dụng <Can> component ở bất kỳ đâu mà không cần truyền ability
 * 2. Ability tự động update khi user thay đổi
 */

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { createContextualCan } from '@casl/react';
import { AppAbility, defineAbilityFor, defaultAbility } from './ability';
import { User } from './types';

/**
 * =============================================================================
 * TẠO CONTEXT
 * =============================================================================
 */

// Context chứa ability - giá trị mặc định là defaultAbility (guest)
export const AbilityContext = createContext<AppAbility>(defaultAbility);

/**
 * createContextualCan: Tạo component <Can> đã kết nối với AbilityContext
 *
 * Component Can cho phép conditional rendering dựa trên quyền:
 * <Can I="create" a="Article">
 *   <CreateButton />  // Chỉ render nếu user có quyền create Article
 * </Can>
 */
export const Can = createContextualCan(AbilityContext.Consumer);

/**
 * =============================================================================
 * AUTH CONTEXT - Quản lý user và ability
 * =============================================================================
 */

interface AuthContextType {
  user: User | null;
  ability: AppAbility;
  login: (user: User) => void;
  logout: () => void;
  switchRole: (role: User['role']) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

/**
 * =============================================================================
 * ABILITY PROVIDER COMPONENT
 * =============================================================================
 *
 * Provider này:
 * 1. Quản lý state của user
 * 2. Tự động tạo ability mới khi user thay đổi
 * 3. Cung cấp cả user và ability cho children
 */

interface AbilityProviderProps {
  children: ReactNode;
}

// Mock users cho demo - trong thực tế sẽ lấy từ API
const mockUsers: Record<User['role'], User> = {
  admin: {
    id: 1,
    name: 'Admin User',
    email: 'admin@example.com',
    role: 'admin',
  },
  operator: {
    id: 2,
    name: 'Operator User',
    email: 'operator@example.com',
    role: 'operator',
  },
  user: {
    id: 3,
    name: 'Normal User',
    email: 'user@example.com',
    role: 'user',
  },
};

export function AbilityProvider({ children }: AbilityProviderProps) {
  const [user, setUser] = useState<User | null>(null);
  const [ability, setAbility] = useState<AppAbility>(defaultAbility);

  /**
   * Login: Set user và tạo ability mới
   */
  const login = useCallback((newUser: User) => {
    setUser(newUser);
    setAbility(defineAbilityFor(newUser));
  }, []);

  /**
   * Logout: Clear user và reset về guest ability
   */
  const logout = useCallback(() => {
    setUser(null);
    setAbility(defaultAbility);
  }, []);

  /**
   * Switch Role: Tiện ích cho demo - chuyển đổi role nhanh
   */
  const switchRole = useCallback((role: User['role']) => {
    const newUser = mockUsers[role];
    setUser(newUser);
    setAbility(defineAbilityFor(newUser));
  }, []);

  return (
    <AuthContext.Provider value={{ user, ability, login, logout, switchRole }}>
      {/* AbilityContext.Provider cung cấp ability cho component <Can> */}
      <AbilityContext.Provider value={ability}>
        {children}
      </AbilityContext.Provider>
    </AuthContext.Provider>
  );
}

/**
 * =============================================================================
 * CUSTOM HOOKS
 * =============================================================================
 */

/**
 * useAuth: Hook để access user và các auth functions
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AbilityProvider');
  }
  return context;
}

/**
 * useAppAbility: Hook để access ability trực tiếp
 *
 * Dùng khi cần kiểm tra quyền trong logic (không phải render):
 *
 * const ability = useAppAbility();
 * if (ability.can('delete', article)) {
 *   // thực hiện delete
 * }
 */
export function useAppAbility() {
  return useContext(AbilityContext);
}
