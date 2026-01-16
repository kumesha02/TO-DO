'use client';

import { useSession } from '@/lib/auth-client';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { TodoList } from '@/components/todos/todo-list';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { LogOut } from 'lucide-react';
import { signOut } from '@/lib/auth-client';

export default function DashboardPage() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    useEffect(() => {
        if (!isPending && !session) {
            router.push('/');
        }
    }, [session, isPending, router]);

    const handleLogout = async () => {
        await signOut();
        router.push('/');
    };

    if (isPending) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-muted-foreground">Loading...</p>
            </div>
        );
    }

    if (!session) {
        return null;
    }

    const roleColors: Record<string, string> = {
        USER: 'bg-blue-500',
        MANAGER: 'bg-green-500',
        ADMIN: 'bg-purple-500',
    };

    const userRole = (session.user as any).role || 'USER';

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <header className="bg-white dark:bg-gray-800 border-b">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <div>
                        <h1 className="text-2xl font-bold">Todo Dashboard</h1>
                        <p className="text-sm text-muted-foreground">
                            Welcome, {session.user.name || session.user.email}
                        </p>
                    </div>
                    <div className="flex items-center gap-4">
                        <Badge className={roleColors[userRole]}>
                            {userRole}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={handleLogout}>
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="container mx-auto px-4 py-8">
                <TodoList currentUser={session.user} />
            </main>
        </div>
    );
}
