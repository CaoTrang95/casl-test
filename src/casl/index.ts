/**
 * =============================================================================
 * CASL MODULE EXPORTS
 * =============================================================================
 *
 * File này export tất cả các thành phần cần thiết từ module CASL
 * Giúp import dễ dàng hơn: import { Can, useAuth } from '@/casl'
 */

// Types
export type { User, Article, Comment, Report, SystemSettings, Role, Actions, Subjects } from './types';

// Ability
export { defineAbilityFor, defaultAbility, createSubject } from './ability';
export type { AppAbility } from './ability';

// Context và Hooks
export { AbilityProvider, AbilityContext, Can, useAuth, useAppAbility } from './AbilityContext';
