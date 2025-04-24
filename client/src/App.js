import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import AboutUs from "./components/AboutUs";
import Dashboard from "./components/Dashboard";
import CustomerSignup from "./components/CustomerSignup";
import WorkerSignup from "./components/WorkerSignup";
import AdminSignup from "./components/AdminSignup";
import Signup from "./components/Signup";
import CustomerDashboard from "./components/CustomerDashboard";
import WorkerDashboard from "./components/WorkerDashboard"; 
import AdminDashboard from './components/AdminDashboard';
import PostJobForm from "./components/PostJobForm"; 
import { MyJobs } from './components/MyJobs';
import { AvailableJobs } from './components/AvailableJobs';
import ApplicationsPage from './components/ApplicationsPage';
import FindWorkers from './components/FindWorkers';
import AcceptedJobs from './components/AcceptedJobs';
import CompletedJobReview from "./components/CompletedJobReview"; 
import JobHistoryView from "./components/JobHistoryView";



function App() {
  const [role, setRole] = useState(""); // Store role state

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home setRole={setRole} />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/customer-signup" element={<CustomerSignup />} />
        <Route path="/worker-signup" element={<WorkerSignup />} />
        <Route path="/admin-signup" element={<AdminSignup />} />
        <Route path="/Dashboard" element={<Dashboard />} />
        <Route path="/customer-dashboard" element={<CustomerDashboard />} />
        <Route path="/worker-dashboard" element={<WorkerDashboard />} /> 
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/post-job" element={<PostJobForm />} />
        <Route path="/posted-jobs" element={<MyJobs />} />
       
        <Route path="/available-jobs" element={<AvailableJobs />} />  
        <Route path="/applications" element={<ApplicationsPage />} />
        <Route path="/find-workers" element={<FindWorkers />} />
        <Route path="/accepted-jobs" element={<AcceptedJobs />} />
        <Route path="/completed-job-review" element={<CompletedJobReview />} /> {/* Newly added route */}
        <Route path="/job-history" element={<JobHistoryView />} />
        <Route path="/job-history-view" element={<JobHistoryView />} />
      </Routes>
    </Router>
  );
}

export default App;
