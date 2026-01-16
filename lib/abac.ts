import { User, Todo } from "@prisma/client";

/**
 * ABAC Policy: Can the user view todos?
 * 
 * Rules:
 * - USER: Can view their own todos only
 * - MANAGER: Can view all todos
 * - ADMIN: Can view all todos
 */
export function canView(user: User, todo?: Todo): boolean {
    // Managers and Admins can view all todos
    if (user.role === 'MANAGER' || user.role === 'ADMIN') {
        return true;
    }

    // Users can only view their own todos
    if (user.role === 'USER') {
        if (todo) {
            return todo.userId === user.id;
        }
        return true; // Can view their own list
    }

    return false;
}

/**
 * ABAC Policy: Can the user create todos?
 * 
 * Rules:
 * - USER: Can create todos
 * - MANAGER: Cannot create todos
 * - ADMIN: Cannot create todos
 */
export function canCreate(user: User): boolean {
    return user.role === 'USER';
}

/**
 * ABAC Policy: Can the user update a todo?
 * 
 * Rules:
 * - USER: Can update their own todos only
 * - MANAGER: Cannot update todos
 * - ADMIN: Cannot update todos
 */
export function canUpdate(user: User, todo: Todo): boolean {
    if (user.role !== 'USER') {
        return false;
    }

    return todo.userId === user.id;
}

/**
 * ABAC Policy: Can the user delete a todo?
 * 
 * Rules:
 * - USER: Can delete their own todos ONLY if status is DRAFT
 * - MANAGER: Cannot delete todos
 * - ADMIN: Can delete any todo regardless of status
 */
export function canDelete(user: User, todo: Todo): boolean {
    // Admin can delete any todo
    if (user.role === 'ADMIN') {
        return true;
    }

    // Manager cannot delete
    if (user.role === 'MANAGER') {
        return false;
    }

    // User can only delete their own draft todos
    if (user.role === 'USER') {
        return todo.userId === user.id && todo.status === 'DRAFT';
    }

    return false;
}

/**
 * Get user permissions for a specific todo
 */
export function getTodoPermissions(user: User, todo: Todo) {
    return {
        canView: canView(user, todo),
        canUpdate: canUpdate(user, todo),
        canDelete: canDelete(user, todo),
    };
}
