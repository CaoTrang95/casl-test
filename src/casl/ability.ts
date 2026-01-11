/**
 * =============================================================================
 * CASL ABILITY DEFINITIONS - Trái tim của hệ thống phân quyền
 * =============================================================================
 *
 * FILE NÀY RẤT QUAN TRỌNG - Đây là nơi định nghĩa TẤT CẢ quyền cho mỗi role
 *
 * KHÁI NIỆM CƠ BẢN:
 * ----------------
 * 1. AbilityBuilder: Công cụ để xây dựng các rules
 * 2. can(action, subject): Cho phép user thực hiện action trên subject
 * 3. cannot(action, subject): Cấm user thực hiện action trên subject
 * 4. Conditions: Điều kiện để áp dụng rule (ví dụ: chỉ edit bài của mình)
 */

import {
  AbilityBuilder,
  createMongoAbility,
  MongoAbility,
} from '@casl/ability';
import type { User, Actions } from './types';

/**
 * =============================================================================
 * ĐỊNH NGHĨA APP ABILITY TYPE
 * =============================================================================
 *
 * AppAbility là type chính cho ability trong app:
 * - Sử dụng MongoAbility với conditions
 * - [Actions, Subjects] định nghĩa các action và subject có thể có
 */
// Định nghĩa các subject types
type Subjects = 'Article' | 'Comment' | 'Report' | 'User' | 'SystemSettings' | 'all';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppAbility = MongoAbility<[Actions, Subjects | any]>;

/**
 * =============================================================================
 * FUNCTION CHÍNH: defineAbilityFor
 * =============================================================================
 *
 * Function này nhận vào user và trả về ability object chứa tất cả quyền
 *
 * CẤU TRÚC:
 * - can(action, subject)           : Cho phép action trên subject
 * - can(action, subject, fields)   : Cho phép action trên các fields cụ thể
 * - can(action, subject, conditions): Cho phép với điều kiện
 * - cannot(action, subject)        : Cấm action (override can)
 */
export function defineAbilityFor(user: User | null): AppAbility {
  /**
   * createMongoAbility: Tạo ability sử dụng MongoDB-style conditions
   * Ví dụ conditions: { authorId: user.id } - chỉ cho phép nếu authorId = user.id
   */
  const { can, cannot, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  if (!user) {
    // =========================================================================
    // GUEST (không đăng nhập) - Chỉ đọc bài đã publish
    // =========================================================================
    can('read', 'Article', { published: true } as const);
    can('read', 'Comment');

    return build();
  }

  // Định nghĩa quyền dựa trên role
  switch (user.role) {
    // =========================================================================
    // ADMIN - Toàn quyền
    // =========================================================================
    case 'admin':
      /**
       * 'manage' + 'all' = Toàn quyền trên mọi thứ
       * Đây là cách ngắn gọn nhất để cấp full access
       */
      can('manage', 'all');
      break;

    // =========================================================================
    // OPERATOR - Quản lý hệ thống, kiểm duyệt content
    // =========================================================================
    case 'operator':
      // Đọc tất cả articles (kể cả chưa publish)
      can('read', 'Article');

      // Có thể publish/moderate articles (không thể edit nội dung)
      can('publish', 'Article');
      can('moderate', 'Article');

      // Quản lý comments (CRUD)
      can('manage', 'Comment');

      // Đọc và tạo reports
      can('read', 'Report');
      can('create', 'Report');

      // Quản lý system settings
      can('manage', 'SystemSettings');

      // Đọc danh sách users
      can('read', 'User');

      // KHÔNG THỂ xóa users (dù có thể đọc)
      cannot('delete', 'User');
      break;

    // =========================================================================
    // USER - Quyền cơ bản
    // =========================================================================
    case 'user':
      // ---------------------------------------------------------------------
      // Articles
      // ---------------------------------------------------------------------
      // Đọc bài đã publish
      can('read', 'Article', { published: true } as const);

      // Tạo bài mới
      can('create', 'Article');

      /**
       * QUAN TRỌNG: Điều kiện ownership
       * { authorId: user.id } nghĩa là chỉ cho phép nếu article.authorId === user.id
       * Đây là cách CASL kiểm tra "chỉ được edit bài của mình"
       */
      can('update', 'Article', { authorId: user.id } as const);
      can('delete', 'Article', { authorId: user.id } as const);

      // User có thể đọc bài chưa publish CỦA CHÍNH MÌNH
      can('read', 'Article', { authorId: user.id, published: false } as const);

      // ---------------------------------------------------------------------
      // Comments
      // ---------------------------------------------------------------------
      can('read', 'Comment');
      can('create', 'Comment');
      can('update', 'Comment', { authorId: user.id } as const);
      can('delete', 'Comment', { authorId: user.id } as const);

      // ---------------------------------------------------------------------
      // User profile - chỉ xem và sửa của mình
      // ---------------------------------------------------------------------
      can('read', 'User', { id: user.id } as const);
      can('update', 'User', { id: user.id } as const);
      break;
  }

  /**
   * build() - Tạo ability object từ các rules đã định nghĩa
   * Object này sẽ được dùng để kiểm tra quyền trong app
   */
  return build();
}

/**
 * =============================================================================
 * DEFAULT ABILITY - Dùng khi chưa có user
 * =============================================================================
 */
export const defaultAbility = defineAbilityFor(null);

/**
 * =============================================================================
 * UTILITY: subject() - Gắn type cho object
 * =============================================================================
 *
 * CASL cần biết subject type khi kiểm tra với object thực tế.
 * Function này giúp gắn __typename cho object.
 *
 * Ví dụ:
 * const article = { id: 1, authorId: 3, title: 'Test' };
 * ability.can('update', subject('Article', article));
 */
export function subject<T extends object>(
  type: string,
  object: T
): T & { __typename: string } {
  return { ...object, __typename: type };
}

// Alias for backward compatibility
export const createSubject = subject;
