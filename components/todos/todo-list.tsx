'use client';

import { useState } from 'react';
import { TodoCard } from './todo-card';
import { TodoForm } from './todo-form';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useTodos, useDeleteTodo } from '@/hooks/use-todos';
import { Plus } from 'lucide-react';

interface TodoListProps {
    currentUser: any;
}

export function TodoList({ currentUser }: TodoListProps) {
    const { data: todos, isLoading, error } = useTodos();
    const deleteTodo = useDeleteTodo();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<any>(null);
    const [statusFilter, setStatusFilter] = useState<string>('ALL');

    const handleEdit = (todo: any) => {
        setEditingTodo(todo);
        setIsFormOpen(true);
    };

    const handleDelete = async (todo: any) => {
        if (confirm('Are you sure you want to delete this todo?')) {
            try {
                await deleteTodo.mutateAsync(todo.id);
            } catch (error: any) {
                alert(error.message || 'Failed to delete todo');
            }
        }
    };

    const handleFormClose = () => {
        setIsFormOpen(false);
        setEditingTodo(null);
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <p className="text-muted-foreground">Loading todos...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex items-center justify-center p-8">
                <p className="text-red-500">Error loading todos: {error.message}</p>
            </div>
        );
    }

    // Filter todos by status
    const filteredTodos = statusFilter === 'ALL'
        ? todos
        : todos?.filter(todo => todo.status === statusFilter);

    const canCreate = currentUser.role === 'USER';

    return (
        <div className="space-y-6">
            {/* Header with actions */}
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h2 className="text-2xl font-bold">
                        {currentUser.role === 'USER' ? 'My Todos' : 'All Todos'}
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        {filteredTodos?.length || 0} {statusFilter === 'ALL' ? 'total' : statusFilter.toLowerCase()} todos
                    </p>
                </div>

                <div className="flex gap-2">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="ALL">All Statuses</SelectItem>
                            <SelectItem value="DRAFT">Draft</SelectItem>
                            <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                            <SelectItem value="COMPLETED">Completed</SelectItem>
                        </SelectContent>
                    </Select>

                    {canCreate && (
                        <Button onClick={() => setIsFormOpen(true)}>
                            <Plus className="h-4 w-4 mr-2" />
                            New Todo
                        </Button>
                    )}
                </div>
            </div>

            {/* Todo list */}
            {filteredTodos && filteredTodos.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {filteredTodos.map((todo) => (
                        <TodoCard
                            key={todo.id}
                            todo={todo}
                            currentUser={currentUser}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    ))}
                </div>
            ) : (
                <div className="text-center p-8 border border-dashed rounded-lg">
                    <p className="text-muted-foreground">
                        {statusFilter === 'ALL'
                            ? canCreate
                                ? 'No todos yet. Create your first one!'
                                : 'No todos to display.'
                            : `No ${statusFilter.toLowerCase()} todos.`
                        }
                    </p>
                </div>
            )}

            {/* Todo form dialog */}
            <TodoForm
                open={isFormOpen}
                onOpenChange={handleFormClose}
                todo={editingTodo}
            />
        </div>
    );
}
