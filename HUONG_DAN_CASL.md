# Hướng Dẫn Sử Dụng CASL Trong React/Next.js

## 📚 Mục Lục

1. [CASL là gì?](#casl-là-gì)
2. [Cài đặt](#cài-đặt)
3. [Các khái niệm cơ bản](#các-khái-niệm-cơ-bản)
4. [Định nghĩa Ability](#định-nghĩa-ability)
5. [Sử dụng trong React](#sử-dụng-trong-react)
6. [Các pattern phổ biến](#các-pattern-phổ-biến)

---

## CASL là gì?

**CASL** (pronounced "castle") là thư viện JavaScript để quản lý **Authorization** (phân quyền).

CASL giúp trả lời câu hỏi: **"User này có quyền làm gì?"**

### Ưu điểm của CASL:

- ✅ Isomorphic: Chạy được cả frontend và backend
- ✅ Type-safe với TypeScript
- ✅ Declarative: Định nghĩa quyền rõ ràng
- ✅ Flexible: Hỗ trợ conditions phức tạp

---

## Cài đặt

```bash
npm install @casl/ability @casl/react
# hoặc
yarn add @casl/ability @casl/react
```

---

## Các Khái Niệm Cơ Bản

### 1. Subject (Đối tượng)

Subject là **thứ** mà user có thể tương tác:
- `Article` - Bài viết
- `Comment` - Bình luận
- `User` - Người dùng
- `all` - TẤT CẢ subjects (dùng cho admin)

### 2. Action (Hành động)

Action là **việc** user có thể làm:
- `create` - Tạo mới
- `read` - Đọc/xem
- `update` - Cập nhật
- `delete` - Xóa
- `manage` - TẤT CẢ actions (dùng cho admin)
- Custom: `publish`, `moderate`, etc.

### 3. Conditions (Điều kiện)

Conditions cho phép kiểm tra với **điều kiện cụ thể**:

```typescript
// Chỉ được update nếu là tác giả
can('update', 'Article', { authorId: user.id });
```

---

## Định Nghĩa Ability

### Cấu trúc cơ bản

```typescript
import { AbilityBuilder, createMongoAbility } from '@casl/ability';

function defineAbilityFor(user) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  // Định nghĩa quyền ở đây
  can('read', 'Article');           // Có thể đọc Article
  can('create', 'Article');         // Có thể tạo Article
  cannot('delete', 'User');         // KHÔNG thể xóa User

  return build();
}
```

### Ví dụ phân quyền theo role

```typescript
function defineAbilityFor(user) {
  const { can, cannot, build } = new AbilityBuilder(createMongoAbility);

  if (!user) {
    // Guest - chỉ đọc
    can('read', 'Article', { published: true });
    return build();
  }

  switch (user.role) {
    case 'admin':
      // Admin - toàn quyền
      can('manage', 'all');
      break;

    case 'moderator':
      // Moderator - quản lý content
      can('read', 'all');
      can('update', 'Article');
      can('delete', 'Comment');
      cannot('delete', 'User'); // Ngoại trừ xóa user
      break;

    case 'user':
      // User - quyền cơ bản + ownership
      can('create', 'Article');
      can('read', 'Article', { published: true });
      can('update', 'Article', { authorId: user.id }); // Chỉ bài của mình
      can('delete', 'Article', { authorId: user.id });
      break;
  }

  return build();
}
```

---

## Sử Dụng Trong React

### 1. Setup Context

```tsx
// AbilityContext.tsx
import { createContext } from 'react';
import { createContextualCan } from '@casl/react';
import { defineAbilityFor } from './ability';

export const AbilityContext = createContext(defineAbilityFor(null));
export const Can = createContextualCan(AbilityContext.Consumer);
```

### 2. Wrap App với Provider

```tsx
// App.tsx hoặc layout.tsx
import { AbilityContext } from './AbilityContext';
import { defineAbilityFor } from './ability';

function App() {
  const user = useCurrentUser(); // Lấy user từ auth
  const ability = defineAbilityFor(user);

  return (
    <AbilityContext.Provider value={ability}>
      <YourApp />
    </AbilityContext.Provider>
  );
}
```

### 3. Sử dụng Component `<Can>`

```tsx
import { Can } from './AbilityContext';

function ArticleActions({ article }) {
  return (
    <div>
      {/* Hiển thị nút Edit nếu có quyền update */}
      <Can I="update" a="Article">
        <button>Edit</button>
      </Can>

      {/* Hiển thị nút Delete nếu có quyền delete */}
      <Can I="delete" a="Article">
        <button>Delete</button>
      </Can>

      {/* Hiển thị message nếu KHÔNG có quyền */}
      <Can not I="delete" a="Article">
        <span>Bạn không có quyền xóa</span>
      </Can>
    </div>
  );
}
```

### 4. Sử dụng Hook

```tsx
import { useContext } from 'react';
import { AbilityContext } from './AbilityContext';

function ArticleActions({ article }) {
  const ability = useContext(AbilityContext);

  const handleDelete = () => {
    // Kiểm tra quyền trước khi thực hiện
    if (ability.can('delete', 'Article')) {
      deleteArticle(article.id);
    } else {
      alert('Bạn không có quyền xóa!');
    }
  };

  return (
    <button onClick={handleDelete}>Delete</button>
  );
}
```

---

## Các Pattern Phổ Biến

### 1. Kiểm tra ownership

```typescript
// Định nghĩa
can('update', 'Article', { authorId: user.id });

// Kiểm tra với object thực
import { subject } from '@casl/ability';

const article = { id: 1, authorId: 123, title: 'My Post' };
ability.can('update', subject('Article', article));
// true nếu user.id === 123
```

### 2. Field-level permissions

```typescript
// Cho phép update chỉ một số fields
can('update', 'User', ['name', 'email']); // Chỉ được update name và email
cannot('update', 'User', ['role']); // Không được update role
```

### 3. Kết hợp nhiều conditions

```typescript
// User chỉ được xóa bài của mình VÀ bài chưa publish
can('delete', 'Article', {
  authorId: user.id,
  published: false
});
```

### 4. Sử dụng với API

```typescript
// Backend middleware
function checkPermission(action, subject) {
  return (req, res, next) => {
    const ability = defineAbilityFor(req.user);

    if (ability.can(action, subject)) {
      next();
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  };
}

// Sử dụng
app.delete('/articles/:id',
  checkPermission('delete', 'Article'),
  deleteArticleHandler
);
```

---

## 📁 Cấu Trúc Project Demo

```
src/
├── casl/
│   ├── types.ts         # Định nghĩa types (User, Article, Actions...)
│   ├── ability.ts       # defineAbilityFor() - logic phân quyền
│   ├── AbilityContext.tsx # React Context và Provider
│   └── index.ts         # Export tất cả
├── components/
│   ├── RoleSwitcher.tsx # Component chọn role demo
│   └── PermissionDemo.tsx # Demo các cách sử dụng
└── app/
    ├── providers.tsx    # Wrap app với AbilityProvider
    └── page.tsx         # Main page
```

---

## 🚀 Chạy Demo

```bash
cd casl-nextjs-demo
npm run dev
```

Mở http://localhost:3000 và thử chuyển đổi giữa các role để xem quyền thay đổi!

---

## 📚 Tài Liệu Tham Khảo

- [CASL Official Docs](https://casl.js.org)
- [@casl/react](https://casl.js.org/v6/en/package/casl-react)
- [CASL Examples](https://github.com/stalniy/casl-examples)
