'use client';

/**
 * =============================================================================
 * PERMISSION DEMO COMPONENT - Demo các cách sử dụng CASL
 * =============================================================================
 *
 * Component này demo 3 cách sử dụng CASL trong React:
 *
 * 1. <Can> Component: Conditional rendering
 * 2. useAppAbility() Hook: Kiểm tra trong logic
 * 3. ability.can() với conditions: Kiểm tra ownership
 */

import { Can, useAppAbility, useAuth, createSubject } from '@/casl';
import { Article, Comment, Report } from '@/casl/types';

// Mock data cho demo
const mockArticle: Article = {
  id: 1,
  title: 'Bài viết mẫu',
  content: 'Nội dung bài viết...',
  authorId: 3, // User ID = 3 (Normal User)
  published: true,
  createdAt: new Date(),
};

const mockUnpublishedArticle: Article = {
  id: 2,
  title: 'Bài viết chưa publish',
  content: 'Draft...',
  authorId: 3,
  published: false,
  createdAt: new Date(),
};

const mockOtherUserArticle: Article = {
  id: 3,
  title: 'Bài viết của user khác',
  content: 'Content...',
  authorId: 999, // Khác với Normal User
  published: true,
  createdAt: new Date(),
};

export function PermissionDemo() {
  const { user } = useAuth();
  const ability = useAppAbility();

  return (
    <div className="space-y-6">
      {/* ===================================================================
          PHẦN 1: SỬ DỤNG <Can> COMPONENT
          =================================================================== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          1️⃣ Sử dụng {"<Can>"} Component
        </h2>
        <p className="text-gray-600 mb-4">
          Component <code className="bg-gray-100 px-1 rounded">{"<Can>"}</code> render
          children chỉ khi user có quyền tương ứng.
        </p>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {/* Kiểm tra quyền đơn giản */}
          <Can I="create" a="Article">
            <PermissionBadge action="create" subject="Article" allowed />
          </Can>

          <Can I="read" a="Article">
            <PermissionBadge action="read" subject="Article" allowed />
          </Can>

          <Can I="delete" a="User">
            <PermissionBadge action="delete" subject="User" allowed />
          </Can>

          <Can I="manage" a="SystemSettings">
            <PermissionBadge action="manage" subject="SystemSettings" allowed />
          </Can>

          <Can I="publish" a="Article">
            <PermissionBadge action="publish" subject="Article" allowed />
          </Can>

          <Can I="moderate" a="Article">
            <PermissionBadge action="moderate" subject="Article" allowed />
          </Can>

          <Can I="create" a="Report">
            <PermissionBadge action="create" subject="Report" allowed />
          </Can>

          <Can I="manage" an="all">
            <PermissionBadge action="manage" subject="all" allowed />
          </Can>
        </div>

        {/* Code example */}
        <CodeBlock
          code={`// Cách sử dụng <Can> component
<Can I="create" a="Article">
  <CreateArticleButton />
</Can>

// Với "not" - hiển thị khi KHÔNG có quyền
<Can not I="delete" a="User">
  <span>Bạn không có quyền xóa user</span>
</Can>`}
        />
      </section>

      {/* ===================================================================
          PHẦN 2: SỬ DỤNG useAppAbility HOOK
          =================================================================== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          2️⃣ Sử dụng useAppAbility() Hook
        </h2>
        <p className="text-gray-600 mb-4">
          Hook <code className="bg-gray-100 px-1 rounded">useAppAbility()</code> cho phép
          kiểm tra quyền trong logic JavaScript.
        </p>

        <div className="bg-gray-50 p-4 rounded-lg space-y-2">
          <PermissionCheck
            label="ability.can('create', 'Article')"
            result={ability.can('create', 'Article')}
          />
          <PermissionCheck
            label="ability.can('delete', 'User')"
            result={ability.can('delete', 'User')}
          />
          <PermissionCheck
            label="ability.can('manage', 'all')"
            result={ability.can('manage', 'all')}
          />
          <PermissionCheck
            label="ability.cannot('publish', 'Article')"
            result={ability.cannot('publish', 'Article')}
          />
        </div>

        <CodeBlock
          code={`// Kiểm tra quyền trong event handler
const ability = useAppAbility();

const handleDelete = () => {
  if (ability.can('delete', 'Article')) {
    // Thực hiện delete
  } else {
    alert('Bạn không có quyền!');
  }
};`}
        />
      </section>

      {/* ===================================================================
          PHẦN 3: KIỂM TRA VỚI CONDITIONS (OWNERSHIP)
          =================================================================== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          3️⃣ Kiểm tra Ownership (Điều kiện)
        </h2>
        <p className="text-gray-600 mb-4">
          CASL cho phép định nghĩa điều kiện như "chỉ được edit bài của mình".
          Sử dụng <code className="bg-gray-100 px-1 rounded">createSubject()</code> để CASL
          nhận diện object type.
        </p>

        <div className="space-y-4">
          {/* Bài viết của user hiện tại */}
          <div className="bg-blue-50 p-4 rounded-lg">
            <h4 className="font-semibold text-blue-800 mb-2">
              📝 Bài viết của User ID: 3 (Normal User)
            </h4>
            <p className="text-sm text-blue-600 mb-2">authorId: {mockArticle.authorId}</p>
            <div className="flex gap-2 flex-wrap">
              <PermissionCheck
                label="update"
                result={ability.can(
                  'update',
                  createSubject('Article', mockArticle)
                )}
              />
              <PermissionCheck
                label="delete"
                result={ability.can(
                  'delete',
                  createSubject('Article', mockArticle)
                )}
              />
            </div>
          </div>

          {/* Bài viết của user khác */}
          <div className="bg-orange-50 p-4 rounded-lg">
            <h4 className="font-semibold text-orange-800 mb-2">
              📝 Bài viết của User khác (ID: 999)
            </h4>
            <p className="text-sm text-orange-600 mb-2">
              authorId: {mockOtherUserArticle.authorId}
            </p>
            <div className="flex gap-2 flex-wrap">
              <PermissionCheck
                label="update"
                result={ability.can(
                  'update',
                  createSubject('Article', mockOtherUserArticle)
                )}
              />
              <PermissionCheck
                label="delete"
                result={ability.can(
                  'delete',
                  createSubject('Article', mockOtherUserArticle)
                )}
              />
            </div>
          </div>

          {/* Bài viết chưa publish */}
          <div className="bg-purple-50 p-4 rounded-lg">
            <h4 className="font-semibold text-purple-800 mb-2">
              📝 Bài viết chưa publish (Draft)
            </h4>
            <p className="text-sm text-purple-600 mb-2">
              published: false, authorId: {mockUnpublishedArticle.authorId}
            </p>
            <div className="flex gap-2 flex-wrap">
              <PermissionCheck
                label="read"
                result={ability.can(
                  'read',
                  createSubject('Article', mockUnpublishedArticle)
                )}
              />
            </div>
            <p className="text-xs text-purple-500 mt-2">
              * Guest không đọc được, User chỉ đọc draft của mình, Operator/Admin đọc tất cả
            </p>
          </div>
        </div>

        <CodeBlock
          code={`// Kiểm tra quyền với object thực tế
import { createSubject } from '@/casl';

const article = { id: 1, authorId: 3, title: '...' };

// Gắn type cho object để CASL nhận diện
const articleWithType = createSubject('Article', article);

// Kiểm tra - CASL sẽ so sánh authorId với user.id
ability.can('update', articleWithType);
// -> true nếu user.id === article.authorId

// Hoặc sử dụng trong <Can> component
<Can I="update" this={articleWithType}>
  <EditButton />
</Can>`}
        />
      </section>

      {/* ===================================================================
          PHẦN 4: BẢNG TỔNG HỢP QUYỀN
          =================================================================== */}
      <section className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4 text-gray-800">
          📊 Bảng tổng hợp quyền theo Role
        </h2>
        <PermissionTable currentRole={user?.role || null} />
      </section>
    </div>
  );
}

// =============================================================================
// HELPER COMPONENTS
// =============================================================================

function PermissionBadge({
  action,
  subject,
  allowed,
}: {
  action: string;
  subject: string;
  allowed: boolean;
}) {
  return (
    <div
      className={`p-2 rounded text-center text-sm ${
        allowed ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      }`}
    >
      <div className="font-medium">{action}</div>
      <div className="text-xs opacity-75">{subject}</div>
    </div>
  );
}

function PermissionCheck({ label, result }: { label: string; result: boolean }) {
  return (
    <div className="flex items-center gap-2">
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs ${
          result ? 'bg-green-500' : 'bg-red-500'
        }`}
      >
        {result ? '✓' : '✗'}
      </span>
      <code className="text-sm">{label}</code>
      <span className={`text-sm ${result ? 'text-green-600' : 'text-red-600'}`}>
        → {result.toString()}
      </span>
    </div>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <pre className="mt-4 bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
      <code>{code}</code>
    </pre>
  );
}

function PermissionTable({ currentRole }: { currentRole: string | null }) {
  const permissions = [
    { subject: 'Article', actions: ['create', 'read', 'update', 'delete', 'publish'] },
    { subject: 'Comment', actions: ['create', 'read', 'update', 'delete'] },
    { subject: 'Report', actions: ['create', 'read'] },
    { subject: 'User', actions: ['read', 'update', 'delete'] },
    { subject: 'SystemSettings', actions: ['manage'] },
  ];

  const roles = ['guest', 'user', 'operator', 'admin'];

  const getPermission = (role: string, subject: string, action: string): string => {
    // Simplified permission matrix for display
    const matrix: Record<string, Record<string, Record<string, string>>> = {
      admin: {
        Article: { create: '✓', read: '✓', update: '✓', delete: '✓', publish: '✓' },
        Comment: { create: '✓', read: '✓', update: '✓', delete: '✓' },
        Report: { create: '✓', read: '✓' },
        User: { read: '✓', update: '✓', delete: '✓' },
        SystemSettings: { manage: '✓' },
      },
      operator: {
        Article: { create: '✗', read: '✓', update: '✗', delete: '✗', publish: '✓' },
        Comment: { create: '✓', read: '✓', update: '✓', delete: '✓' },
        Report: { create: '✓', read: '✓' },
        User: { read: '✓', update: '✗', delete: '✗' },
        SystemSettings: { manage: '✓' },
      },
      user: {
        Article: { create: '✓', read: '◐', update: '◐', delete: '◐', publish: '✗' },
        Comment: { create: '✓', read: '✓', update: '◐', delete: '◐' },
        Report: { create: '✗', read: '✗' },
        User: { read: '◐', update: '◐', delete: '✗' },
        SystemSettings: { manage: '✗' },
      },
      guest: {
        Article: { create: '✗', read: '◐', update: '✗', delete: '✗', publish: '✗' },
        Comment: { create: '✗', read: '✓', update: '✗', delete: '✗' },
        Report: { create: '✗', read: '✗' },
        User: { read: '✗', update: '✗', delete: '✗' },
        SystemSettings: { manage: '✗' },
      },
    };

    return matrix[role]?.[subject]?.[action] || '✗';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-100">
            <th className="p-2 text-left">Subject</th>
            <th className="p-2 text-left">Action</th>
            {roles.map((role) => (
              <th
                key={role}
                className={`p-2 text-center ${
                  (currentRole === role || (!currentRole && role === 'guest'))
                    ? 'bg-blue-200'
                    : ''
                }`}
              >
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {permissions.map(({ subject, actions }) =>
            actions.map((action, actionIndex) => (
              <tr key={`${subject}-${action}`} className="border-b">
                {actionIndex === 0 && (
                  <td rowSpan={actions.length} className="p-2 font-medium bg-gray-50">
                    {subject}
                  </td>
                )}
                <td className="p-2">{action}</td>
                {roles.map((role) => {
                  const perm = getPermission(role, subject, action);
                  return (
                    <td
                      key={role}
                      className={`p-2 text-center ${
                        (currentRole === role || (!currentRole && role === 'guest'))
                          ? 'bg-blue-50'
                          : ''
                      }`}
                    >
                      <span
                        className={
                          perm === '✓'
                            ? 'text-green-600'
                            : perm === '✗'
                            ? 'text-red-500'
                            : 'text-yellow-600'
                        }
                      >
                        {perm}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <div className="mt-2 text-xs text-gray-500">
        <span className="text-green-600">✓</span> = Có quyền |{' '}
        <span className="text-red-500">✗</span> = Không có quyền |{' '}
        <span className="text-yellow-600">◐</span> = Có điều kiện (ownership)
      </div>
    </div>
  );
}
