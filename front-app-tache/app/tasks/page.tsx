import { AuthGuard } from "@/components/auth-guard"
import { Navbar } from "@/components/navbar"
import { TaskForm } from "@/components/task-form"
import { TaskList } from "@/components/task-list"

export default function TasksPage() {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto px-4 py-8 max-w-4xl">
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-1">
              <TaskForm />
            </div>
            <div className="lg:col-span-2">
              <TaskList />
            </div>
          </div>
        </main>
      </div>
    </AuthGuard>
  )
}
