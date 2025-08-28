"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext} from "@/components/ui/pagination"
import { tasksApi, type Task } from "@/lib/api"
import { Trash2, Clock, CheckCircle, Circle } from "lucide-react"
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/alert-dialog"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const statusConfig = {
  TODO: { label: "À faire", icon: Circle, variant: "secondary" as const },
  IN_PROGRESS: { label: "En cours", icon: Clock, variant: "default" as const },
  DONE: { label: "Terminé", icon: CheckCircle, variant: "outline" as const },
}

export function TaskList() {
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const queryClient = useQueryClient()

  const {
    data: tasks = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["tasks"],
    queryFn: tasksApi.getTasks,
  })

  const updateMutation = useMutation({
    mutationFn: (data: { id: string; titre?: string; description?: string; status?: Task["status"] }) => {
      const { id, ...fields } = data
      return tasksApi.updateTask(id, fields)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: tasksApi.deleteTask,
    onMutate: async (deletedTaskId) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] })
      
      const previousTasks = queryClient.getQueryData<Task[]>(["tasks"])
      
      queryClient.setQueryData<Task[]>(["tasks"], (old) => {
        return old?.filter(task => task.id !== deletedTaskId) || []
      })
      
      return { previousTasks }
    },
    onError: (err, deletedTaskId, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(["tasks"], context.previousTasks)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] })
    },
  })



  const handleDelete = async (taskId: string) => {
    try {
      await deleteMutation.mutateAsync(taskId)
      setDeleteId(null)
    } catch (error) {
      console.error("Erreur lors de la suppression:", error)
    }
  }

  const filteredTasks = tasks.filter((task) => statusFilter === "all" || task.status === statusFilter)

  const [page, setPage] = useState(1)
  const tasksPerPage = 4
  const paginatedTasks = filteredTasks.slice((page - 1) * tasksPerPage, page * tasksPerPage)

  if (isLoading) {
    return <div className="text-center py-8">Chargement des tâches...</div>
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Erreur lors du chargement des tâches. Veuillez réessayer.</AlertDescription>
      </Alert>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Mes tâches</h2>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filtrer par statut" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes les tâches</SelectItem>
            <SelectItem value="TODO">À faire</SelectItem>
            <SelectItem value="IN_PROGRESS">En cours</SelectItem>
            <SelectItem value="DONE">Terminées</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredTasks.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {(() => {
              if (statusFilter === "all") {
                return "Aucune tâche pour le moment. Créez votre première tâche !"
              }
              let statusLabel = ""
              if (statusFilter === "TODO") {
                statusLabel = "à faire"
              } else if (statusFilter === "IN_PROGRESS") {
                statusLabel = "en cours"
              } else {
                statusLabel = "terminée"
              }
              return `Aucune tâche ${statusLabel}.`
            })()}
          </CardContent>
        </Card>
      ) : (
     <div>
  <div className="grid gap-4">
    {paginatedTasks.map((task) => {
      const config = statusConfig[task.status]
      const Icon = config?.icon

      return (
        <Card key={task.id}>
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between">
              <CardTitle className="text-lg">{task.titre}</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant={config?.variant ?? "secondary"} className="flex items-center gap-1">
                  {Icon && <Icon className="h-3 w-3" />}
                  {config?.label }
                </Badge>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteId(task.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Confirmer la suppression</AlertDialogTitle>
                    </AlertDialogHeader>
                    <p>Êtes-vous sûr de vouloir supprimer cette tâche ? Cette action est irréversible.</p>
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button variant="outline" onClick={() => setDeleteId(null)}>Annuler</Button>
                      </AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button
                          variant="destructive"
                          onClick={() => {
                            if (deleteId) handleDelete(deleteId)
                          }}
                          disabled={deleteMutation.isPending}
                        >
                          {deleteMutation.isPending ? "Suppression..." : "Supprimer"}
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" onClick={() => setEditTask(task)}>
                      Modifier
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Modifier la tâche</DialogTitle>
                    </DialogHeader>
                    {editTask && editTask.id === task.id && (
                      <form
                        className="space-y-4"
                        onSubmit={e => {
                          e.preventDefault()
                          const payload: { id: string; titre?: string; description?: string; status?: Task["status"] } = { id: editTask.id }
                          if (editTask.titre !== undefined) payload.titre = editTask.titre
                          if (editTask.description !== undefined) payload.description = editTask.description
                          if (editTask.status !== undefined) payload.status = editTask.status
                          updateMutation.mutate(payload, {
                            onSuccess: () => setEditTask(null)
                          })
                        }}
                      >
                        <div>
                          <label htmlFor={`edit-task-title-${editTask.id}`} className="block mb-1">Titre</label>
                          <input
                            id={`edit-task-title-${editTask.id}`}
                            className="w-full border rounded px-2 py-1"
                            value={editTask.titre}
                            onChange={e => setEditTask({ ...editTask, titre: e.target.value })}
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-task-description-${editTask.id}`} className="block mb-1">Description</label>
                          <textarea
                            id={`edit-task-description-${editTask.id}`}
                            className="w-full border rounded px-2 py-1"
                            value={editTask.description || ""}
                            onChange={e => setEditTask({ ...editTask, description: e.target.value })}
                          />
                        </div>
                        <div>
                          <label htmlFor={`edit-task-status-${editTask.id}`} className="block mb-1">Statut</label>
                          <Select
                            value={editTask.status}
                            onValueChange={(status: Task["status"]) => setEditTask({ ...editTask, status })}
                          >
                            <SelectTrigger id={`edit-task-status-${editTask.id}`} className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="TODO">À faire</SelectItem>
                              <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                              <SelectItem value="DONE">Terminé</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <Button type="submit" disabled={updateMutation.isPending}>
                          Enregistrer
                        </Button>
                      </form>
                    )}
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            {task.description && <p className="text-muted-foreground mb-4">{task.description}</p>}

            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Statut:</span>
              <Select
                value={task.status}
                onValueChange={(status: Task["status"]) => updateMutation.mutate({ id: task.id, status })}
                disabled={updateMutation.isPending}
              >
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TODO">À faire</SelectItem>
                  <SelectItem value="IN_PROGRESS">En cours</SelectItem>
                  <SelectItem value="DONE">Terminé</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      )
    })}
  </div>
  
  <Pagination>
    <PaginationContent>
      <PaginationItem>
        <PaginationPrevious
          href="#"
          onClick={e => { e.preventDefault(); setPage(page > 1 ? page - 1 : 1) }}
        />
      </PaginationItem>
      {Array.from({ length: Math.ceil(filteredTasks.length / tasksPerPage) }).map((_, i) => {
        const pageNumber = i + 1
        return (
          <PaginationItem key={`page-${pageNumber}`}>
            <PaginationLink
              href="#"
              isActive={page === pageNumber}
              onClick={e => { e.preventDefault(); setPage(pageNumber) }}
            >
              {pageNumber}
            </PaginationLink>
          </PaginationItem>
        )
      })}
      <PaginationItem>
        <PaginationNext
          href="#"
          onClick={e => { e.preventDefault(); setPage(page < Math.ceil(filteredTasks.length / tasksPerPage) ? page + 1 : page) }}
        />
      </PaginationItem>
    </PaginationContent>
  </Pagination>
</div>
      )}
    </div>
  )}
