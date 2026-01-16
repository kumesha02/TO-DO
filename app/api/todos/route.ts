import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/get-current-user";
import { canCreate } from "@/lib/abac";

// GET /api/todos - List todos based on user role
export async function GET(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // ABAC: Determine what todos the user can view
        let todos;

        if (user.role === 'MANAGER' || user.role === 'ADMIN') {
            // Managers and Admins can see all todos
            todos = await prisma.todo.findMany({
                include: {
                    user: {
                        select: {
                            id: true,
                            name: true,
                            email: true,
                            role: true
                        }
                    }
                },
                orderBy: {
                    createdAt: 'desc'
                }
            });
        } else {
            // Users can only see their own todos
            todos = await prisma.todo.findMany({
                where: {
                    userId: user.id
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
                },
                orderBy: {
                    createdAt: 'desc'
                }
            });
        }

        return NextResponse.json(todos);
    } catch (error) {
        console.error("Error fetching todos:", error);
        return NextResponse.json(
            { error: "Failed to fetch todos" },
            { status: 500 }
        );
    }
}

// POST /api/todos - Create a new todo
export async function POST(request: NextRequest) {
    try {
        const user = await getCurrentUser();

        if (!user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        // ABAC: Check if user can create todos
        if (!canCreate(user)) {
            return NextResponse.json(
                { error: "Forbidden: You don't have permission to create todos" },
                { status: 403 }
            );
        }

        const body = await request.json();
        const { title, description, status } = body;

        // Validation
        if (!title || title.trim() === '') {
            return NextResponse.json(
                { error: "Title is required" },
                { status: 400 }
            );
        }

        const validStatuses = ['DRAFT', 'IN_PROGRESS', 'COMPLETED'];
        if (status && !validStatuses.includes(status)) {
            return NextResponse.json(
                { error: "Invalid status" },
                { status: 400 }
            );
        }

        // Create todo
        const todo = await prisma.todo.create({
            data: {
                title: title.trim(),
                description: description?.trim() || null,
                status: status || 'DRAFT',
                userId: user.id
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

        return NextResponse.json(todo, { status: 201 });
    } catch (error) {
        console.error("Error creating todo:", error);
        return NextResponse.json(
            { error: "Failed to create todo" },
            { status: 500 }
        );
    }
}
