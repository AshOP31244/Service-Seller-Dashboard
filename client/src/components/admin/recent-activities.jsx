import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "../../components/ui/avatar"
import { Badge } from "../../components/ui/badge"

const recentActivities = [
  {
    id: 1,
    user: {
      name: "John Doe",
      email: "john.doe@example.com",
      avatar: "/avatars/01.png",
      initials: "JD"
    },
    action: "Posted a new job",
    details: "Senior Software Engineer at TechCorp",
    time: "2 hours ago",
    type: "job"
  },
  {
    id: 2,
    user: {
      name: "Alice Smith",
      email: "alice.smith@example.com",
      avatar: "/avatars/02.png",
      initials: "AS"
    },
    action: "Registered as a worker",
    details: "Full Stack Developer with 5 years experience",
    time: "3 hours ago",
    type: "registration"
  },
  {
    id: 3,
    user: {
      name: "Robert Johnson",
      email: "robert.j@example.com",
      avatar: "/avatars/03.png",
      initials: "RJ"
    },
    action: "Applied for a job",
    details: "UX Designer at CreativeCo",
    time: "5 hours ago",
    type: "application"
  },
  {
    id: 4,
    user: {
      name: "Emily Davis",
      email: "emily.d@example.com", 
      avatar: "/avatars/04.png",
      initials: "ED"
    },
    action: "Updated profile",
    details: "Added new skills and certifications",
    time: "6 hours ago",
    type: "update"
  },
  {
    id: 5,
    user: {
      name: "Michael Wilson",
      email: "michael.w@example.com",
      avatar: "/avatars/05.png",
      initials: "MW"
    },
    action: "Completed a job",
    details: "Website Development for SmallBiz Inc.",
    time: "1 day ago",
    type: "completion"
  }
]

const getBadgeVariant = (type) => {
  switch (type) {
    case "job": return "default"
    case "registration": return "secondary"
    case "application": return "outline"
    case "update": return "destructive"
    case "completion": return "success"
    default: return "default"
  }
}

function RecentActivities() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Activities</CardTitle>
        <CardDescription>
          Latest actions performed on the platform
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-8">
          {recentActivities.map((activity) => (
            <div key={activity.id} className="flex items-center">
              <Avatar className="h-9 w-9">
                <AvatarImage src={activity.user.avatar} alt={activity.user.name} />
                <AvatarFallback>{activity.user.initials}</AvatarFallback>
              </Avatar>
              <div className="ml-4 space-y-1">
                <p className="text-sm font-medium">{activity.user.name}</p>
                <p className="text-sm text-muted-foreground">
                  {activity.action}: <span className="font-medium">{activity.details}</span>
                </p>
              </div>
              <div className="ml-auto flex flex-col items-end">
                <Badge variant={getBadgeVariant(activity.type)} className="mb-1">
                  {activity.type}
                </Badge>
                <span className="text-xs text-muted-foreground">{activity.time}</span>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}

export default RecentActivities