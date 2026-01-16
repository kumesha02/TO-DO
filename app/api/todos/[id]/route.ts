import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";
import { canUpdate, canDelete } from "@/lib/abac";

// GET /api/todos/:id - Get a specific todo
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const todo = await prisma.todo.findUnique({
            where: { id },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });

        if (!todo) {
            return NextResponse.json(
                { error: "Todo not found" },
                { status: 404 }
            );
        }

        // ABAC: Check if user can view this todo
        if (user.role !== 'MANAGER' && user.role !== 'ADMIN' && todo.userId !== user.id) {
            return NextResponse.json(
                { error: "Forbidden: You can only view your own todos" },
                { status: 403 }
            );
        }

        return NextResponse.json(todo);
    } catch (error) {
        console.error("Error fetching todo:", error);
        return NextResponse.json(
            { error: "Failed to fetch todo" },
            { status: 500 }
        );
    }
}

// PUT /api/todos/:id - Update a todo
export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const todo = await prisma.todo.findUnique({
            where: { id }
        });

        if (!todo) {
            return NextResponse.json(
                { error: "Todo not found" },
                { status: 404 }
            );
        }

        // ABAC: Check if user can update this todo
        if (!canUpdate(user, todo)) {
            return NextResponse.json(
                { error: "Forbidden: You can only update your own todos" },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { title, description, status } = body;

        // Validation
        const validStatuses = ['DRAFT', 'IN_PROGRESS', 'COMPLETED'];
        if (status && !validStatuses.includes(status)) {
            return NextResponse.json(
                { error: "Invalid status" },
                { status: 400 }
            );
        }

        // Update todo
        const updatedTodo = await prisma.todo.update({
            where: { id },
            data: {
                ...(title && { title: title.trim() }),
                ...(description !== undefined && { description: description?.trim() || null }),
                ...(status && { status })
            },
            include: {
                user: {
                    select: {
                        id: true,
                        name: true,
                        email: true,
                        role: true
                    }
                }
            }
        });

        return NextResponse.json(updatedTodo);
    } catch (error) {
        console.error("Error updating todo:", error);
        return NextResponse.json(
            { error: "Failed to update todo" },
            { status: 500 }
        );
    }
}

// DELETE /api/todos/:id - Delete a todo
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const todo = await prisma.todo.findUnique({
            where: { id }
        });

        if (!todo) {
            return NextResponse.json(
                { error: "Todo not found" },
                { status: 404 }
            );
        }

        // ABAC: Check if user can delete this todo
        if (!canDelete(user, todo)) {
            const message = user.role === 'USER'
                ? "Forbidden: You can only delete your own draft todos"
                : "Forbidden: You don't have permission to delete todos";

            return NextResponse.json(
                { error: message },
                { status: 403 }
            );
        }

        // Delete todo
        await prisma.todo.delete({
            where: { id }
        });

        return NextResponse.json(
            { message: "Todo deleted successfully" },
            { status: 200 }
        );
    } catch (error) {
        console.error("Error deleting todo:", error);
        return NextResponse.json(
            { error: "Failed to delete todo" },
            { status: 500 }
        );
    }
}
