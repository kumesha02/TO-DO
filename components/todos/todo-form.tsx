'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCreateTodo, useUpdateTodo } from '@/hooks/use-todos';
import { Todo } from '@prisma/client';

interface TodoFormProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    todo?: Todo;
}

export function TodoForm({ open, onOpenChange, todo }: TodoFormProps) {
    const isEditing = !!todo;
    const [title, setTitle] = useState(todo?.title || '');
    const [description, setDescription] = useState(todo?.description || '');
    const [status, setStatus] = useState(todo?.status || 'DRAFT');

    const createTodo = useCreateTodo();
    const updateTodo = useUpdateTodo();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            if (isEditing) {
                await updateTodo.mutateAsync({
                    id: todo.id,
                    title,
                    description,
                    status,
                });
            } else {
                await createTodo.mutateAsync({
                    title,
                    description,
                    status,
                });
            }

            // Reset form
            setTitle('');
            setDescription('');
            setStatus('DRAFT');
            onOpenChange(false);
        } catch (error) {
            console.error('Error saving todo:', error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{isEditing ? 'Edit Todo' : 'Create New Todo'}</DialogTitle>
                    <DialogDescription>
                        {isEditing ? 'Update your todo details' : 'Add a new todo to your list'}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="title">Title</Label>
                        <Input
                            id="title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter todo title"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter todo description (optional)"
                            rows={3}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={status} onValueChange={setStatus}>
                            <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="DRAFT">Draft</SelectItem>
                                <SelectItem value="IN_PROGRESS">In Progress</SelectItem>
                                <SelectItem value="COMPLETED">Completed</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={createTodo.isPending || updateTodo.isPending}
                        >
                            {createTodo.isPending || updateTodo.isPending
                                ? 'Saving...'
                                : isEditing
                                    ? 'Update'
                                    : 'Create'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
