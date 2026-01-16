import { LoginForm } from "@/components/auth/login-form";
import { RegisterForm } from "@/components/auth/register-form";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Todo App with ABAC
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            A demonstration of Attribute-Based Access Control with role-based permissions.
            Experience different access levels for User, Manager, and Admin roles.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
          <div>
            <LoginForm />
          </div>
          <div>
            <RegisterForm />
          </div>
        </div>

        {/* ABAC Info */}
        <div className="mt-16 max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold mb-6 text-center">Role Permissions</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="font-semibold text-lg mb-2 text-blue-600">User</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ Create todos</li>
                <li>✓ View own todos</li>
                <li>✓ Update own todos</li>
                <li>✓ Delete own DRAFT todos</li>
                <li>✗ Delete IN_PROGRESS/COMPLETED</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="font-semibold text-lg mb-2 text-green-600">Manager</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ View all todos</li>
                <li>✗ Create todos</li>
                <li>✗ Update todos</li>
                <li>✗ Delete todos</li>
              </ul>
            </div>
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
              <h3 className="font-semibold text-lg mb-2 text-purple-600">Admin</h3>
              <ul className="space-y-2 text-sm">
                <li>✓ View all todos</li>
                <li>✓ Delete any todo</li>
                <li>✗ Create todos</li>
                <li>✗ Update todos</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
