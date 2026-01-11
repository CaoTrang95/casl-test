/**
 * =============================================================================
 * CASL TYPES - Định nghĩa các types cho hệ thống phân quyền
 * =============================================================================
 *
 * GIẢI THÍCH:
 * - Subject: Là đối tượng mà user có thể tương tác (Article, User, Comment, etc.)
 * - Action: Là hành động user có thể thực hiện (create, read, update, delete)
 * - Role: Vai trò của user trong hệ thống
 */

// Định nghĩa các role trong hệ thống
export type Role = 'admin' | 'user' | 'operator';

// Định nghĩa user interface
export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

// Định nghĩa các Subject (đối tượng) trong hệ thống
// Mỗi subject có thể có các field riêng để CASL kiểm tra điều kiện

export interface Article {
  id: number;
  title: string;
  content: string;
  authorId: number;  // Dùng để kiểm tra ownership
  published: boolean;
  createdAt: Date;
}

export interface Comment {
  id: number;
  content: string;
  authorId: number;
  articleId: number;
  createdAt: Date;
}

export interface Report {
  id: number;
  title: string;
  data: string;
  createdBy: number;
  createdAt: Date;
}

// Định nghĩa Settings cho operator quản lý
export interface SystemSettings {
  id: number;
  key: string;
  value: string;
}

/**
 * =============================================================================
 * QUAN TRỌNG: Subject Types cho CASL
 * =============================================================================
 *
 * CASL cần biết tên của các subject để kiểm tra quyền.
 * 'all' là subject đặc biệt, nghĩa là TẤT CẢ các subject.
 */
export type Subjects =
  | 'Article'
  | 'Comment'
  | 'Report'
  | 'User'
  | 'SystemSettings'
  | 'all';  // 'all' cho phép định nghĩa quyền áp dụng cho mọi subject

/**
 * =============================================================================
 * Actions - Các hành động có thể thực hiện
 * =============================================================================
 *
 * - 'manage': Action đặc biệt của CASL, nghĩa là TẤT CẢ các action
 * - CRUD actions: create, read, update, delete
 * - Custom actions: publish, moderate (bạn có thể thêm bất kỳ action nào)
 */
export type Actions =
  | 'manage'    // Tất cả actions (dùng cho admin)
  | 'create'
  | 'read'
  | 'update'
  | 'delete'
  | 'publish'   // Custom action: xuất bản article
  | 'moderate'; // Custom action: kiểm duyệt content
