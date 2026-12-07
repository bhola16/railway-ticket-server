
"use client"

import {
  Check,
  ChevronDown,
  Loader2,
  Search,
  ShieldCheck,
  TrainFront,
  UserRound,
  Users,
} from "lucide-react"
import { useEffect, useState } from "react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"


import { toast } from "sonner"
import { getAllUsers, updateUserRole } from "@/lib/admin/user/user-api"

type UserRole = "passenger" | "operator" | "admin"

interface User {
  id: string
  name: string
  email: string
  image?: string | null
  role: UserRole
}

interface ApiUser {
  _id: string
  name: string
  email: string
  image?: string | null
  role: UserRole
}

interface UsersResponse {
  data: ApiUser[]
}

const roleStyles: Record<UserRole, string> = {
  admin:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  operator:
    "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  passenger:
    "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
}

const roleOptions: {
  value: UserRole
  label: string
  description: string
  icon: typeof UserRound
}[] = [
  {
    value: "passenger",
    label: "Passenger",
    description: "Regular user access",
    icon: UserRound,
  },
  {
    value: "operator",
    label: "Operator",
    description: "Manage train operations",
    icon: TrainFront,
  },
  {
    value: "admin",
    label: "Administrator",
    description: "Full administrative access",
    icon: ShieldCheck,
  },
]

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true)

        const result = (await getAllUsers()) as UsersResponse | null

        if (!result) return

        const formattedUsers: User[] = result.data.map((user) => ({
          id: user._id,
          name: user.name,
          email: user.email,
          image: user.image,
          role: user.role,
        }))

        setUsers(formattedUsers)
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to load users."
        )
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  const updateRole = async (userId: string, newRole: UserRole) => {
    if (updatingUserId) return

    const currentUser = users.find((user) => user.id === userId)

    if (!currentUser || currentUser.role === newRole) return

    try {
      setUpdatingUserId(userId)

      const result = await updateUserRole(userId, newRole)

      if (!result) return

      setUsers((previousUsers) =>
        previousUsers.map((user) =>
          user.id === userId ? { ...user, role: newRole } : user
        )
      )

      toast.success(
        `${currentUser.name}'s role changed to ${newRole}.`
      )
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to update user role."
      )
    } finally {
      setUpdatingUserId(null)
    }
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  )

  const adminCount = users.filter(
    (user) => user.role === "admin"
  ).length

  const operatorCount = users.filter(
    (user) => user.role === "operator"
  ).length

  const passengerCount = users.filter(
    (user) => user.role === "passenger"
  ).length

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Users & Roles
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage Railbondhu users and control their access permissions.
        </p>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-muted p-3">
              <Users className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-purple-100 p-3 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Administrators
              </p>
              <p className="text-2xl font-bold">{adminCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-blue-100 p-3 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              <TrainFront className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Operators</p>
              <p className="text-2xl font-bold">{operatorCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center gap-4 p-5">
            <div className="rounded-lg bg-emerald-100 p-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              <UserRound className="size-5" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Passengers</p>
              <p className="text-2xl font-bold">{passengerCount}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <CardTitle>All Users</CardTitle>
              <CardDescription>
                View and manage registered users.
              </CardDescription>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="pl-9"
              />
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-32 text-center">
                      <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                        Loading users...
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => {
                    const isUpdating = updatingUserId === user.id

                    return (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage
                                src={user.image ?? undefined}
                                alt={user.name}
                              />
                              <AvatarFallback>
                                {user.name
                                  .split(" ")
                                  .map((part) => part[0])
                                  .slice(0, 2)
                                  .join("")
                                  .toUpperCase()}
                              </AvatarFallback>
                            </Avatar>

                            <div className="min-w-0">
                              <p className="truncate font-medium">
                                {user.name}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>
                          <Badge
                            variant="secondary"
                            className={roleStyles[user.role]}
                          >
                            {user.role.charAt(0).toUpperCase() +
                              user.role.slice(1)}
                          </Badge>
                        </TableCell>

                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              disabled={isUpdating}
                              className="inline-flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-50"
                            >
                              {isUpdating ? (
                                <Loader2 className="size-4 animate-spin" />
                              ) : (
                                <ShieldCheck className="size-4" />
                              )}
                              Change Role
                              <ChevronDown className="size-4 text-muted-foreground" />
                            </DropdownMenuTrigger>

                            <DropdownMenuContent align="end" className="w-64">
                              {roleOptions.map((option) => {
                                const Icon = option.icon
                                const isCurrentRole =
                                  user.role === option.value

                                return (
                                  <DropdownMenuItem
                                    key={option.value}
                                    disabled={isCurrentRole || isUpdating}
                                    onClick={() =>
                                      updateRole(user.id, option.value)
                                    }
                                    className="flex items-center gap-3 py-2.5"
                                  >
                                    <div className="rounded-md bg-muted p-2">
                                      <Icon className="size-4" />
                                    </div>

                                    <div className="flex-1">
                                      <p className="font-medium">
                                        {option.label}
                                      </p>
                                      <p className="text-xs text-muted-foreground">
                                        {option.description}
                                      </p>
                                    </div>

                                    {isCurrentRole && (
                                      <Check className="size-4 text-primary" />
                                    )}
                                  </DropdownMenuItem>
                                )
                              })}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    )
                  })
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={3}
                      className="h-32 text-center text-muted-foreground"
                    >
                      {search
                        ? "No users match your search."
                        : "No users found."}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
