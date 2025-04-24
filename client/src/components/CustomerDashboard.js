import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import "../styles/CustomerDashboard.css";
import { 
  Bell, 
  User, 
  Briefcase, 
  UserSearch, 
  ClipboardList, 
  Settings,
  Home,
  HelpCircle,
  LogOut,
  ChevronRight,
  Search,
  Calendar,
  DollarSign,
  Star,
  CheckCircle,
  Clock,
  TrendingUp,
  ChevronDown,
  ChevronUp
} from "lucide-react";

import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "./ui/dropdown-menu";
import {
  Card,
  CardContent,
  CardHeader,
  CardDescription, 
  CardTitle,
  CardFooter
} from "./ui/card";
import { Badge } from "./ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Progress } from "./ui/progress";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";

const CustomerDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [notificationCount, setNotificationCount] = useState(4);
  const [activeJobs, setActiveJobs] = useState(0);
  const [completedJobs, setCompletedJobs] = useState([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [user, setUser] = useState({
    name: "Thomas Anderson",
    avatar: "/api/placeholder/40/40",
    initials: "TA"
  });

  useEffect(() => {
    fetchNotificationCount();
    fetchCompletedJobs();
    setActiveJobs(8);
    setTotalSpent(4350);

    if (location.state?.completedJob) {
      setCompletedJobs(prev => {
        if (!prev.some(job => job.jobId === location.state.completedJob.jobId)) {
          return [...prev, location.state.completedJob];
        }
        return prev;
      });
    }
  }, [location.state]);

  const fetchNotificationCount = async () => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        "http://localhost:5000/api/jobs/my-applications/count",
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      if (data.success) {
        setNotificationCount(data.count);
      }
    } catch (error) {
      console.error("Error fetching notification count:", error);
    }
  };

  const fetchCompletedJobs = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login');
        return;
      }
      const response = await fetch("http://localhost:5000/api/jobs/my-jobs/completed", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (data.success) {
        setCompletedJobs(data.jobs);
      }
    } catch (error) {
      console.error("Error fetching completed jobs:", error);
    }
  };

  const features = [
    {
      title: "Post a New Job",
      description: "Describe your project needs and connect with qualified professionals.",
      icon: <Briefcase className="h-10 w-10 text-primary" />,
      image: "/api/placeholder/300/160",
      onClick: () => navigate("/post-job"),
      cta: "Create Job",
      highlight: true
    },
    {
      title: "Find Skilled Professionals",
      description: "Browse vetted experts filtered by skills, ratings, and specialties.",
      icon: <UserSearch className="h-10 w-10 text-primary" />,
      image: "/api/placeholder/300/160",
      onClick: () => navigate("/find-workers"),
      cta: "Browse Professionals",
      highlight: false
    },
    {
      title: "Manage Your Projects",
      description: "Track progress, communicate with workers, and manage payments in one place.",
      icon: <ClipboardList className="h-10 w-10 text-primary" />,
      image: "/api/placeholder/300/160",
      onClick: () => navigate("/posted-jobs"),
      cta: "View Projects",
      highlight: false,
      badge: activeJobs > 0 ? `${activeJobs} active` : null
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1 } 
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { 
      y: 0, 
      opacity: 1,
      transition: { duration: 0.5 }
    }
  };

  // Completed Projects Card (updated to redirect to CompletedJobReview page)
  const CompletedProjectsCard = () => (
    <Card 
      className="border-l-4 border-l-green-500" 
      onClick={() => navigate("/completed-job-review", { state: { completedJobs } })} 
      style={{ cursor: "pointer" }}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          Completed Projects
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center">
          <div className="text-3xl font-bold">{completedJobs.length}</div>
          <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
            <CheckCircle className="h-6 w-6 text-green-500" />
          </div>
        </div>
        <Progress 
          value={completedJobs.length > 0 ? (completedJobs.length / (activeJobs + completedJobs.length)) * 100 : 0} 
          className="mt-2 h-2 bg-green-100" 
        />
        <Button 
          variant="link" 
          className="p-0 h-auto text-green-500" 
          onClick={(e) => {
            e.stopPropagation(); // Prevent the card's onClick from firing
            navigate("/completed-job-review", { state: { completedJobs } })
          }}
        >
          View completed jobs →
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* Header and Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 shadow-sm">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.div
              className="flex items-center gap-2 mr-6"
              whileHover={{ scale: 1.05 }}
              onClick={() => navigate("/dashboard")}
              style={{ cursor: "pointer" }}
            >
              <div className="h-9 w-9 rounded-md bg-primary flex items-center justify-center">
                <Home className="h-5 w-5 text-primary-foreground" />
              </div>
              <h2 className="font-bold text-xl">SkillConnect</h2>
            </motion.div>
            
            <div className="hidden md:flex gap-1">
              <Button variant="ghost" onClick={() => navigate("/dashboard")}>Dashboard</Button>
              <Button variant="ghost" onClick={() => navigate("/posted-jobs")}>My Jobs</Button>
              <Button variant="ghost" onClick={() => navigate("/messages")}>Messages</Button>
              <Button variant="ghost" onClick={() => navigate("/find-workers")}>Find Pros</Button>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <div className="relative hidden md:flex items-center">
              <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search professionals or services..."
                className="w-64 pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <Button
              variant="ghost"
              size="icon"
              className="relative"
              onClick={() => navigate("/applications")}
            >
              <Bell className="h-5 w-5" />
              {notificationCount > 0 && (
                <span className="absolute right-0 top-0 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                  {notificationCount}
                </span>
              )}
            </Button>
            
            <Button
              variant="ghost"
              onClick={() => navigate("/help")}
            >
              <HelpCircle className="h-5 w-5 mr-2" />
              <span className="hidden sm:inline">Help</span>
            </Button>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 pl-2">
                  <Avatar className="h-9 w-9 border border-muted">
                    <AvatarImage src={user.avatar} alt={user.name} />
                    <AvatarFallback>{user.initials}</AvatarFallback>
                  </Avatar>
                  <span className="hidden md:inline">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuItem onClick={() => navigate("/customer-profile")}>
                  <User className="mr-2 h-4 w-4" />
                  <span>My Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/settings")}>
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Account Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/manage-payments")}>
                  <DollarSign className="mr-2 h-4 w-4" />
                  <span>Billing & Payments</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/logout")} className="text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <motion.div 
          className="flex flex-col gap-10"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Hero Welcome Section */}
          <motion.section variants={itemVariants} className="rounded-xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent p-8 border">
            <div className="flex flex-col-reverse md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">Welcome back, {user.name}</h1>
                <p className="text-muted-foreground max-w-md">
                  Find skilled professionals, manage your projects, and track progress all in one dashboard.
                </p>
                <div className="flex gap-3">
                  <Button onClick={() => navigate("/post-job")}>
                    Post a New Job
                  </Button>
                  <Button variant="outline" onClick={() => navigate("/find-workers")}>
                    Browse Professionals
                  </Button>
                </div>
              </div>
              <img 
                src="/api/placeholder/300/200" 
                alt="Dashboard illustration" 
                className="rounded-lg shadow-md"
              />
            </div>
          </motion.section>

          {/* Stats Overview */}
          <motion.section variants={itemVariants}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Active Projects */}
              <Card className="border-l-4 border-l-primary" onClick={() => navigate("/posted-jobs")} style={{ cursor: "pointer" }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Active Projects
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="text-3xl font-bold">{activeJobs}</div>
                    <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                      <Clock className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <Progress value={activeJobs > 0 ? (activeJobs / (activeJobs + completedJobs.length)) * 100 : 0} className="mt-2 h-2" />
                </CardContent>
              </Card>

              {/* Replace the old Completed Projects Card with our new component */}
              <CompletedProjectsCard />

              {/* New Applications */}
              <Card className="border-l-4 border-l-blue-500" onClick={() => navigate("/applications")} style={{ cursor: "pointer" }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    New Applications
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="text-3xl font-bold">{notificationCount}</div>
                    <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                      <User className="h-6 w-6 text-blue-500" />
                    </div>
                  </div>
                  <Button variant="link" className="p-0 h-auto text-blue-500" onClick={() => navigate("/applications")}>
                    View applications →
                  </Button>
                </CardContent>
              </Card>

              {/* Total Spent */}
              <Card className="border-l-4 border-l-amber-500" onClick={() => navigate("/manage-payments")} style={{ cursor: "pointer" }}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Total Spent
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div className="text-3xl font-bold">${totalSpent}</div>
                    <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                      <DollarSign className="h-6 w-6 text-amber-500" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-green-600 text-sm mt-2">
                    <TrendingUp className="h-4 w-4" />
                    <span>12% from last month</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.section>

          {/* Main Content Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Actions */}
              <motion.section variants={itemVariants}>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold">Quick Actions</h2>
                  <Button variant="ghost" size="sm" onClick={() => navigate("/all-services")}>
                    View all services <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
                
                <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-3">
                  {features.map((feature, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ y: -5 }}
                      transition={{ duration: 0.2 }}
                    >
                      <Card
                        className={`h-full transition-all hover:shadow-lg ${
                          feature.highlight 
                            ? "border-primary/50 shadow-md" 
                            : "hover:border-primary/30"
                        }`}
                        onClick={feature.onClick}
                        style={{ cursor: "pointer" }}
                      >
                        <img 
                          src={feature.image} 
                          alt={feature.title} 
                          className="w-full h-40 object-cover rounded-t-lg"
                        />
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            {feature.icon}
                            {feature.badge && (
                              <Badge variant="secondary" className="bg-primary/20 text-primary">
                                {feature.badge}
                              </Badge>
                            )}
                          </div>
                          <CardTitle className="mt-4 text-xl">{feature.title}</CardTitle>
                          <CardDescription>{feature.description}</CardDescription>
                        </CardHeader>
                        <CardFooter>
                          <Button 
                            onClick={feature.onClick}
                            variant={feature.highlight ? "default" : "outline"}
                            className="w-full"
                          >
                            {feature.cta}
                          </Button>
                        </CardFooter>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </motion.section>
          
              {/* Recent Activity Section */}
              {/* ... (unchanged) */}
            </div>
            
            {/* Right Column - Sidebar */}
            {/* ... (unchanged) */}
          </div>
        </motion.div>
      </main>
    </div>
  );
};

export default CustomerDashboard;