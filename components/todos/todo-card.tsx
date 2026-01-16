'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Pencil, Trash2 } from 'lucide-react';

interface TodoCardProps {
    todo: any;
    currentUser: any;
    onEdit: (todo: any) => void;
    onDelete: (todo: any) => void;
}

const statusColors: Record<string, string> = {
    DRAFT: 'bg-gray-500',
    IN_PROGRESS: 'bg-blue-500',
    COMPLETED: 'bg-green-500',
};

const statusLabels: Record<string, string> = {
    DRAFT: 'Draft',
    IN_PROGRESS: 'In Progress',
    COMPLETED: 'Completed',
};

export function TodoCard({ todo, currentUser, onEdit, onDelete }: TodoCardProps) {
    // ABAC check for permissions
    const canEdit = currentUser.role === 'USER' && todo.userId === currentUser.id;
    const canDeleteTodo =
        currentUser.role === 'ADMIN' ||
        (currentUser.role === 'USER' && todo.userId === currentUser.id && todo.status === 'DRAFT');

    return (
        <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                        <CardTitle className="text-xl">{todo.title}</CardTitle>
                        <CardDescription className="mt-1">
                            Created by {todo.user.name || todo.user.email}
                            {currentUser.role !== 'USER' && (
                                <Badge variant="outline" className="ml-2">
                                    {todo.user.role}
                                </Badge>
                            )}
                        </CardDescription>
                    </div>
                    <Badge className={statusColors[todo.status]}>
                        {statusLabels[todo.status]}
                    </Badge>
                </div>
            </CardHeader>

            {todo.description && (
                <CardContent>
                    <p className="text-sm text-muted-foreground">{todo.description}</p>
                </CardContent>
            )}

            <CardFooter className="flex justify-between">
                <div className="text-xs text-muted-foreground">
                    {new Date(todo.createdAt).toLocaleDateString()}
                </div>

                <div className="flex gap-2">
                    {canEdit && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onEdit(todo)}
                        >
                            <Pencil className="h-4 w-4 mr-1" />
                            Edit
                        </Button>
                    )}

                    {canDeleteTodo && (
                        <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => onDelete(todo)}
                        >
                            <Trash2 className="h-4 w-4 mr-1" />
                            Delete
                        </Button>
                    )}
                </div>
            </CardFooter>
        </Card>
    );
}
