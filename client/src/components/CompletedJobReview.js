import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Star } from "lucide-react";
import { Button } from "./ui/button";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "./ui/card";

const CompletedJobReview = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [completedJobs, setCompletedJobs] = useState(location.state?.completedJobs || []);
  const [reviews, setReviews] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!completedJobs.length) {
      fetchCompletedJobs();
    }
  }, []);

  const fetchCompletedJobs = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login');
        return;
      }
      
      const response = await fetch("http://localhost:5000/api/jobs/my-jobs/completed", {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        console.log("Completed jobs data:", data.jobs);
        setCompletedJobs(data.jobs);
        
        // For each job that doesn't have a workerId, fetch the job details
        const jobsWithoutWorker = data.jobs.filter(job => !job.workerId);
        if (jobsWithoutWorker.length > 0) {
          console.log(`Fetching additional details for ${jobsWithoutWorker.length} jobs`);
          await Promise.all(jobsWithoutWorker.map(job => fetchJobDetails(job.jobId)));
        }
      } else {
        throw new Error(data.message || "Failed to load completed jobs");
      }
    } catch (error) {
      console.error("Error fetching completed jobs:", error);
      setError("Failed to load completed jobs. Please try again later.");
    } finally {
      setLoading(false);
    }
  };
  
  const fetchJobDetails = async (jobId) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;
      
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      if (data.success && data.job && data.job.assignedWorker) {
        // Update the job in the completedJobs array
        setCompletedJobs(prevJobs => prevJobs.map(job => {
          if (job.jobId === jobId) {
            return {
              ...job,
              workerId: data.job.assignedWorker._id,
              workerName: data.job.assignedWorker.name || job.workerName || "Unknown Worker"
            };
          }
          return job;
        }));
      }
    } catch (error) {
      console.error(`Error fetching details for job ${jobId}:`, error);
      // We don't set the global error here, as this is just for one job
    }
  };

  const handleReviewChange = (jobId, field, value) => {
    setReviews(prev => ({
      ...prev,
      [jobId]: {
        ...prev[jobId],
        [field]: value
      }
    }));
  };

  const handleSubmitReview = async (jobId) => {
    if (submitting[jobId]) return;
    
    try {
      // Find the job being reviewed
      const job = completedJobs.find(j => j.jobId === jobId);
      if (!job) {
        console.error("Job not found:", jobId);
        return;
      }
      
      const reviewData = {
        rating: reviews[jobId].rating,
        quality: reviews[jobId].quality,
        punctuality: reviews[jobId].punctuality,
        communication: reviews[jobId].communication,
        workerId: job.workerId
      };
      
      // Set submitting state for this job
      setSubmitting(prev => ({ ...prev, [jobId]: true }));
      
      const token = localStorage.getItem("token");
      if (!token) {
        navigate('/login');
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/review`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(reviewData)
      });
      
      if (!response.ok) {
        throw new Error(`Server responded with ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      
      if (data.success) {
        // Add the review to the job data
        const updatedJob = {
          ...job,
          review: {
            rating: reviewData.rating,
            quality: reviewData.quality,
            punctuality: reviewData.punctuality,
            communication: reviewData.communication,
            reviewedAt: new Date().toISOString()
          }
        };
        
        // Update completed jobs list
        const updatedJobs = completedJobs.map(j => 
          j.jobId === jobId ? updatedJob : j
        );
        
        setCompletedJobs(updatedJobs);
        
        // Clear the review form for this job
        setReviews(prev => {
          const updated = { ...prev };
          delete updated[jobId];
          return updated;
        });
        
        // Redirect to job history view with the updated jobs
        navigate("/job-history-view", { 
          state: { 
            completedJobs: updatedJobs,
            selectedJobId: jobId,
            reviewSubmitted: true
          } 
        });
      } else {
        alert(data.message || "Failed to submit review");
      }
    } catch (error) {
      console.error("Error submitting review:", error);
      alert("Failed to submit review. Please try again later.");
    } finally {
      setSubmitting(prev => ({ ...prev, [jobId]: false }));
    }
  };

  const isReviewComplete = (jobId) => {
    const review = reviews[jobId] || {};
    return review.rating && review.quality && review.punctuality && review.communication;
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="container">
        <h1 className="text-3xl font-bold mb-6">Review Completed Jobs</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}
        
        {loading && <p className="text-center py-4">Loading completed jobs...</p>}
        
        {!loading && completedJobs.length === 0 && (
          <div className="text-center py-8">
            <h2 className="text-xl font-medium">No completed jobs to review</h2>
            <p className="text-muted-foreground mt-2">Once you have completed jobs, they will appear here for review</p>
            <Button className="mt-4" onClick={() => navigate('/dashboard')}>
              Return to Dashboard
            </Button>
          </div>
        )}
        
        {!loading && completedJobs.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {completedJobs.map(job => (
              <Card key={job.jobId} className="border-l-4 border-l-green-500">
                <CardHeader>
                  <CardTitle className="text-lg font-semibold">
                    {job.title}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Completed by {job.workerName || "Unknown Worker"} on {new Date(job.completedAt || Date.now()).toLocaleDateString()}
                  </p>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Rating Stars */}
                  <div>
                    <Label className="block text-sm font-medium mb-2">Overall Rating</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map(star => (
                        <Star
                          key={star}
                          className={`h-6 w-6 cursor-pointer ${reviews[job.jobId]?.rating >= star ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`}
                          onClick={() => handleReviewChange(job.jobId, 'rating', star)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* MCQ Questions */}
                  <div>
                    <Label className="block text-sm font-medium mb-2">Work Quality</Label>
                    <RadioGroup
                      value={reviews[job.jobId]?.quality || ''}
                      onValueChange={(value) => handleReviewChange(job.jobId, 'quality', value)}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Excellent" id={`${job.jobId}-quality-excellent`} />
                        <Label htmlFor={`${job.jobId}-quality-excellent`}>Excellent</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Good" id={`${job.jobId}-quality-good`} />
                        <Label htmlFor={`${job.jobId}-quality-good`}>Good</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Fair" id={`${job.jobId}-quality-fair`} />
                        <Label htmlFor={`${job.jobId}-quality-fair`}>Fair</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Poor" id={`${job.jobId}-quality-poor`} />
                        <Label htmlFor={`${job.jobId}-quality-poor`}>Poor</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium mb-2">Punctuality</Label>
                    <RadioGroup
                      value={reviews[job.jobId]?.punctuality || ''}
                      onValueChange={(value) => handleReviewChange(job.jobId, 'punctuality', value)}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Always" id={`${job.jobId}-punctuality-always`} />
                        <Label htmlFor={`${job.jobId}-punctuality-always`}>Always</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Mostly" id={`${job.jobId}-punctuality-mostly`} />
                        <Label htmlFor={`${job.jobId}-punctuality-mostly`}>Mostly</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Sometimes" id={`${job.jobId}-punctuality-sometimes`} />
                        <Label htmlFor={`${job.jobId}-punctuality-sometimes`}>Sometimes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Never" id={`${job.jobId}-punctuality-never`} />
                        <Label htmlFor={`${job.jobId}-punctuality-never`}>Never</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div>
                    <Label className="block text-sm font-medium mb-2">Communication</Label>
                    <RadioGroup
                      value={reviews[job.jobId]?.communication || ''}
                      onValueChange={(value) => handleReviewChange(job.jobId, 'communication', value)}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Great" id={`${job.jobId}-communication-great`} />
                        <Label htmlFor={`${job.jobId}-communication-great`}>Great</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Good" id={`${job.jobId}-communication-good`} />
                        <Label htmlFor={`${job.jobId}-communication-good`}>Good</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Okay" id={`${job.jobId}-communication-okay`} />
                        <Label htmlFor={`${job.jobId}-communication-okay`}>Okay</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="Bad" id={`${job.jobId}-communication-bad`} />
                        <Label htmlFor={`${job.jobId}-communication-bad`}>Bad</Label>
                      </div>
                    </RadioGroup>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button
                    className="w-full"
                    onClick={() => handleSubmitReview(job.jobId)}
                    disabled={submitting[job.jobId] || !isReviewComplete(job.jobId)}
                  >
                    {submitting[job.jobId] ? "Submitting..." : "Submit Review"}
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default CompletedJobReview;