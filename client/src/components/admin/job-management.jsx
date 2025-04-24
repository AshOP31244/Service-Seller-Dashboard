import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Button } from "../../components/ui/button"
import { Input } from "../../components/ui/input"
import { Badge } from "../../components/ui/badge"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "../../components/ui/dropdown-menu"
import { 
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "../../components/ui/dialog"
import { 
  Briefcase, 
  MoreVertical, 
  Search, 
  Plus, 
  Filter, 
  Eye, 
  Edit, 
  Trash, 
  CheckCircle, 
  XCircle 
} from "lucide-react"

const jobsData = [
  {
    id: 1,
    title: "Senior Full Stack Developer",
    company: "TechCorp Inc.",
    location: "San Francisco, CA",
    postedDate: "2025-02-15",
    status: "active",
    applications: 24,
    salary: "$120,000 - $150,000"
  },
  {
    id: 2,
    title: "UX/UI Designer",
    company: "CreativeCo",
    location: "New York, NY",
    postedDate: "2025-02-18",
    status: "active",
    applications: 18,
    salary: "$90,000 - $110,000"
  },
  {
    id: 3,
    title: "DevOps Engineer",
    company: "CloudTech Solutions",
    location: "Remote",
    postedDate: "2025-02-12",
    status: "active",
    applications: 15,
    salary: "$115,000 - $135,000"
  },
  {
    id: 4,
    title: "Product Manager",
    company: "InnovateSoft",
    location: "Austin, TX",
    postedDate: "2025-02-10",
    status: "closed",
    applications: 32,
    salary: "$125,000 - $145,000"
  },
  {
    id: 5,
    title: "Data Scientist",
    company: "AnalyticsPro",
    location: "Seattle, WA",
    postedDate: "2025-02-20",
    status: "active",
    applications: 12,
    salary: "$130,000 - $160,000"
  },
  {
    id: 6,
    title: "Frontend Developer",
    company: "WebSolutions Inc.",
    location: "Boston, MA",
    postedDate: "2025-02-05",
    status: "closed",
    applications: 28,
    salary: "$95,000 - $115,000"
  }
]

function JobManagement() {
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  
  const filteredJobs = jobsData.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         job.company.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesStatus = statusFilter === "all" || job.status === statusFilter
    
    return matchesSearch && matchesStatus
  })

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Job Management</h2>
          <p className="text-muted-foreground">
            Manage and monitor all job postings on the platform
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add New Job
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Job</DialogTitle>
              <DialogDescription>
                Create a new job posting for the platform.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <label htmlFor="title">Job Title</label>
                <Input id="title" placeholder="e.g. Senior Full Stack Developer" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="company">Company</label>
                <Input id="company" placeholder="e.g. TechCorp Inc." />
              </div>
              <div className="grid gap-2">
                <label htmlFor="location">Location</label>
                <Input id="location" placeholder="e.g. San Francisco, CA" />
              </div>
              <div className="grid gap-2">
                <label htmlFor="salary">Salary Range</label>
                <Input id="salary" placeholder="e.g. $120,000 - $150,000" />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline">Cancel</Button>
              <Button>Create Job</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-xl">All Jobs</CardTitle>
              <CardDescription>
                {filteredJobs.length} jobs found
              </CardDescription>
            </div>
            <div className="flex space-x-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search jobs..."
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
                    All Jobs
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("active")}>
                    Active Jobs
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setStatusFilter("closed")}>
                    Closed Jobs
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <div className="grid grid-cols-12 border-b bg-muted/50 p-2 font-medium">
              <div className="col-span-3">Job Title</div>
              <div className="col-span-2">Company</div>
              <div className="col-span-2">Location</div>
              <div className="col-span-1">Applications</div>
              <div className="col-span-2">Salary Range</div>
              <div className="col-span-1">Status</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>
            {filteredJobs.map((job) => (
              <div key={job.id} className="grid grid-cols-12 items-center p-3 border-b">
                <div className="col-span-3 font-medium">{job.title}</div>
                <div className="col-span-2">{job.company}</div>
                <div className="col-span-2">{job.location}</div>
                <div className="col-span-1">{job.applications}</div>
                <div className="col-span-2">{job.salary}</div>
                <div className="col-span-1">
                  <Badge variant={job.status === "active" ? "default" : "secondary"}>
                    {job.status}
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
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem>
                        <Edit className="mr-2 h-4 w-4" />
                        Edit Job
                      </DropdownMenuItem>
                      {job.status === "active" ? (
                        <DropdownMenuItem>
                          <XCircle className="mr-2 h-4 w-4" />
                          Mark as Closed
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Reactivate Job
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem className="text-destructive">
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Job
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default JobManagement