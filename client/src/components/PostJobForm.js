import React, { useState } from "react";
import "../styles/PostJobForm.css";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/card";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Calendar } from "./ui/calendar";  // Ensure calendar.jsx exists in client/src/components/ui/
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon } from "lucide-react";

const PostJobForm = () => {
  const [jobData, setJobData] = useState({
    title: "",
    description: "",
    location: "",
    budget: "",
    deadline: "",
    category: "",
    visibility: "public",
  });

  const [loading, setLoading] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setJobData({ ...jobData, [name]: value });
  };

  const handleSelectChange = (value, name) => {
    setJobData({ ...jobData, [name]: value });
  };

  const handleDateChange = (date) => {
    const formattedDate = format(date, "yyyy-MM-dd");
    setJobData({ ...jobData, deadline: formattedDate });
    setDateOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        throw new Error("Unauthorized! Please log in again.");
      }

      const response = await fetch("http://localhost:5000/api/jobs/post-job", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(jobData),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Something went wrong!");
      }

      alert("✅ Job Posted Successfully!");
      // Clear form after successful submission
      setJobData({
        title: "",
        description: "",
        location: "",
        budget: "",
        deadline: "",
        category: "",
        visibility: "public",
      });
    } catch (err) {
      console.error("❌ Error posting job:", err);
      alert(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-lg">
      <CardHeader className="bg-slate-50 border-b">
        <CardTitle className="text-2xl font-bold text-slate-800">Post a Job</CardTitle>
        <CardDescription>Fill out the form below to post a new service request</CardDescription>
      </CardHeader>
      <CardContent className="pt-6 space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title" className="font-medium">Job Title</Label>
            <Input
              id="title"
              name="title"
              placeholder="Enter job title"
              value={jobData.title}
              onChange={handleChange}
              required
              className="w-full"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="font-medium">Job Description</Label>
            <Textarea
              id="description"
              name="description"
              placeholder="Describe the job requirements and details"
              value={jobData.description}
              onChange={handleChange}
              required
              className="min-h-32"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="location" className="font-medium">Location</Label>
              <Input
                id="location"
                name="location"
                placeholder="Job location"
                value={jobData.location}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="budget" className="font-medium">Budget ($)</Label>
              <Input
                id="budget"
                type="number"
                name="budget"
                placeholder="Budget amount"
                value={jobData.budget}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deadline" className="font-medium">Deadline</Label>
              <Popover open={dateOpen} onOpenChange={setDateOpen}>
                <PopoverTrigger asChild>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start text-left font-normal"
                    id="deadline"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {jobData.deadline ? format(new Date(jobData.deadline), "PPP") : "Select deadline"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={jobData.deadline ? new Date(jobData.deadline) : undefined}
                    onSelect={handleDateChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label htmlFor="category" className="font-medium">Category</Label>
              <Select 
                value={jobData.category} 
                onValueChange={(value) => handleSelectChange(value, "category")}
                required
              >
                <SelectTrigger id="category">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Plumbing">Plumbing</SelectItem>
                  <SelectItem value="Electrical">Electrical</SelectItem>
                  <SelectItem value="Cleaning">Cleaning</SelectItem>
                  <SelectItem value="Carpentry">Carpentry</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label className="font-medium">Visibility</Label>
            <RadioGroup 
              value={jobData.visibility} 
              onValueChange={(value) => handleSelectChange(value, "visibility")}
              className="flex space-x-4"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="public" id="public" />
                <Label htmlFor="public">Public</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="private" id="private" />
                <Label htmlFor="private">Private</Label>
              </div>
            </RadioGroup>
          </div>
          
          <CardFooter className="flex justify-end px-0 pt-4">
            <Button 
              type="submit" 
              className="w-full md:w-auto" 
              disabled={loading}
            >
              {loading ? "Posting..." : "Post Job"}
            </Button>
          </CardFooter>
        </form>
      </CardContent>
    </Card>
  );
};

export default PostJobForm;
