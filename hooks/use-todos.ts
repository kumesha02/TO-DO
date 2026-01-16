'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Todo, User } from '@prisma/client';

type TodoWithUser = Todo & {
    user: Pick<User, 'id' | 'name' | 'email' | 'role'>;
};

type CreateTodoInput = {
    title: string;
    description?: string;
    status?: string;
};

type UpdateTodoInput = {
    id: string;
    title?: string;
    description?: string;
    status?: string;
};

// Fetch all todos
export function useTodos() {
    return useQuery({
        queryKey: ['todos'],
        queryFn: async (): Promise<TodoWithUser[]> => {
            const response = await fetch('/api/todos');

            if (!response.ok) {
                throw new Error('Failed to fetch todos');
            }

            return response.json();
        },
    });
}

// Create a new todo
export function useCreateTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: CreateTodoInput): Promise<TodoWithUser> => {
            const response = await fetch('/api/todos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(input),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to create todo');
            }

            return response.json();
        },
        onSuccess: () => {
            // Invalidate and refetch todos
            queryClient.invalidateQueries({ queryKey: ['todos'] });
        },
    });
}

// Update a todo
export function useUpdateTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (input: UpdateTodoInput): Promise<TodoWithUser> => {
            const { id, ...data } = input;

            const response = await fetch(`/api/todos/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to update todo');
            }

            return response.json();
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['todos'] });
        },
    });
}

// Delete a todo
export function useDeleteTodo() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (id: string): Promise<void> => {
            const response = await fetch(`/api/todos/${id}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to delete todo');
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['todos'] });
        },
    });
}
