import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../components/ui/tabs"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "../../components/ui/dropdown-menu"
import { 
  Users, 
  MoreVertical, 
  Search, 
  Filter, 
  Eye, 
  Edit, 
  Trash, 
  LockIcon, 
  UnlockIcon 
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar"

const usersData = {
  workers: [
    {
      id: 1,
      name: "Alice Johnson",
      email: "alice.j@example.com",
      role: "worker",
      avatar: "/avatars/01.png",
      initials: "AJ",
      skills: ["React", "Node.js", "MongoDB"],
      joinDate: "2025-01-05",
      completedJobs: 12,
      status: "active",
      rating: 4.8
    },
    {
      id: 2,
      name: "Robert Smith",
      email: "robert.s@example.com",
      role: "worker",
      avatar: "/avatars/02.png",
      initials: "RS",
      skills: ["Python", "Django", "PostgreSQL"],
      joinDate: "2025-01-10",
      completedJobs: 8,
      status: "active",
      rating: 4.5
    },
    {
      id: 3,
      name: "Emily Davis",
      email: "emily.d@example.com",
      role: "worker",
      avatar: "/avatars/03.png",
      initials: "ED",
      skills: ["UI/UX Design", "Figma", "Adobe XD"],
      joinDate: "2025-01-18",
      completedJobs: 15,
      status: "active",
      rating: 4.9
    },
    {
      id: 4,
      name: "Michael Wilson",
      email: "michael.w@example.com",
      role: "worker",
      avatar: "/avatars/04.png",
      initials: "MW",
      skills: ["DevOps", "AWS", "Docker"],
      joinDate: "2025-01-20",
      completedJobs: 6,
      status: "suspended",
      rating: 3.7
    }
  ],
  customers: [
    {
      id: 1,
      name: "TechCorp Inc.",
      email: "hr@techcorp.com",
      role: "customer",
      avatar: "/avatars/05.png",
      initials: "TC",
      industry: "Technology",
      joinDate: "2025-01-02",
      postedJobs: 18,
      status: "active"
    },
    {
      id: 2,
      name: "CreativeCo",
      email: "hiring@creativeco.com",
      role: "customer",
      avatar: "/avatars/06.png",
      initials: "CC",
      industry: "Design",
      joinDate: "2025-01-08",
      postedJobs: 12,
      status: "active"
    },
    {
      id: 3,
      name: "FinanceMax",
      email: "recruiters@financemax.com",
      role: "customer",
      avatar: "/avatars/07.png",
      initials: "FM",
      industry: "Finance",
      joinDate: "2025-01-12",
      postedJobs: 9,
      status: "active"
    },
    {
      id: 4,
      name: "HealthCare Plus",
      email: "jobs@healthcareplus.com",
      role: "customer",
      avatar: "/avatars/08.png",
      initials: "HC",
      industry: "Healthcare",
      joinDate: "2025-01-15",
      postedJobs: 14,
      status: "suspended"
    }
  ]
}

function UserManagement() {
  const [activeTab, setActiveTab] = useState("workers")
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  
  const getFilteredUsers = () => {
    const users = activeTab === "workers" ? usersData.workers : usersData.customers
    
    return users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           user.email.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesStatus = statusFilter === "all" || user.status === statusFilter
      
      return matchesSearch && matchesStatus
    })
  }

  const filteredUsers = getFilteredUsers()

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">User Management</h2>
          <p className="text-muted-foreground">
            Manage workers and customers registered on the platform
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl">All Users</CardTitle>
              <CardDescription>
                {filteredUsers.length} users found
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search users..."
                  className="pl-8 w-64"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon">
                    <Filter className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => setStatusFilter("all")}>
                    All Users
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("active")}>
                    Active Users
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("suspended")}>
                    Suspended Users
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="workers" onValueChange={setActiveTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="workers">Workers</TabsTrigger>
              <TabsTrigger value="customers">Customers</TabsTrigger>
            </TabsList>
            
            <TabsContent value="workers">
              <div className="rounded-md border">
                <div className="grid grid-cols-12 border-b bg-muted/50 p-2 font-medium">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-3">Email</div>
                  <div className="col-span-2">Skills</div>
                  <div className="col-span-1">Completed Jobs</div>
                  <div className="col-span-1">Rating</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-1 text-right">Actions</div>
                </div>
                {filteredUsers.map((user) => (
                  <div key={user.id} className="grid grid-cols-12 items-center p-3 border-b">
                    <div className="col-span-3 flex items-center">
                      <Avatar className="h-9 w-9 mr-2">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.initials}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{user.name}</div>
                    </div>
                    <div className="col-span-3">{user.email}</div>
                    <div className="col-span-2">
                      <div className="flex flex-wrap gap-1">
                        {user.skills.map((skill, index) => (
                          <Badge key={index} variant="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-1">{user.completedJobs}</div>
                    <div className="col-span-1">{user.rating}</div>
                    <div className="col-span-1">
                      <Badge variant={user.status === "active" ? "default" : "destructive"}>
                        {user.status}
                      </Badge>
                    </div>
                    <div className="col-span-1 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User
                          </DropdownMenuItem>
                          {user.status === "active" ? (
                            <DropdownMenuItem>
                              <LockIcon className="mr-2 h-4 w-4" />
                              Suspend User
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem>
                              <UnlockIcon className="mr-2 h-4 w-4" />
                              Reactivate User
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-destructive">
                            <Trash className="mr-2 h-4 w-4" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="customers">
              <div className="rounded-md border">
                <div className="grid grid-cols-12 border-b bg-muted/50 p-2 font-medium">
                  <div className="col-span-3">Name</div>
                  <div className="col-span-3">Email</div>
                  <div className="col-span-2">Industry</div>
                  <div className="col-span-2">Posted Jobs</div>
                  <div className="col-span-1">Status</div>
                  <div className="col-span-1 text-right">Actions</div>
                </div>
                {filteredUsers.map((user) => (
                  <div key={user.id} className="grid grid-cols-12 items-center p-3 border-b">
                    <div className="col-span-3 flex items-center">
                      <Avatar className="h-9 w-9 mr-2">
                        <AvatarImage src={user.avatar} alt={user.name} />
                        <AvatarFallback>{user.initials}</AvatarFallback>
                      </Avatar>
                      <div className="font-medium">{user.name}</div>
                    </div>
                    <div className="col-span-3">{user.email}</div>
                    <div className="col-span-2">{user.industry}</div>
                    <div className="col-span-2">{user.postedJobs}</div>
                    <div className="col-span-1">
                      <Badge variant={user.status === "active" ? "default" : "destructive"}>
                        {user.status}
                      </Badge>
                    </div>
                    <div className="col-span-1 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>
                            <Eye className="mr-2 h-4 w-4" />
                            View Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit User
                          </DropdownMenuItem>
                          {user.status === "active" ? (
                            <DropdownMenuItem>
                              <LockIcon className="mr-2 h-4 w-4" />
                              Suspend User
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem>
                              <UnlockIcon className="mr-2 h-4 w-4" />
                              Reactivate User
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem className="text-destructive">
                            <Trash className="mr-2 h-4 w-4" />
                            Delete User
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}

export default UserManagement