// client/src/components/ReviewForm.jsx
import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

const ReviewForm = ({ jobId }) => {
  const [review, setReview] = useState({
    experience: '',
    behavior: '',
    serviceAgain: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReview(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    try {
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('You need to be logged in to submit a review.');
        return;
      }
      
      const response = await fetch(`http://localhost:5000/api/jobs/${jobId}/review`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(review)
      });
      
      if (response.ok) {
        setSubmitted(true);
        alert('Review submitted successfully!');
      } else {
        const errorData = await response.json();
        setError(errorData.message || 'Failed to submit review.');
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      setError('Network error while submitting review. Please try again.');
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle className="text-lg">Leave a Review</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
            {error}
          </div>
        )}
        
        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">How was your experience?</label>
              <Textarea
                name="experience"
                value={review.experience}
                onChange={handleChange}
                className="mt-1"
                placeholder="Describe your experience..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">How was the worker's behavior?</label>
              <Textarea
                name="behavior"
                value={review.behavior}
                onChange={handleChange}
                className="mt-1"
                placeholder="Describe the behavior..."
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Would you use our service again?</label>
              <Input
                name="serviceAgain"
                value={review.serviceAgain}
                onChange={handleChange}
                className="mt-1"
                placeholder="Yes/No and why..."
                required
              />
            </div>
            <Button type="submit" className="w-full">Submit Review</Button>
          </form>
        ) : (
          <div className="text-sm">
            <p className="font-medium text-green-600">Thank you for your review!</p>
            <ul className="list-disc pl-5 mt-2">
              <li><strong>Experience:</strong> {review.experience}</li>
              <li><strong>Behavior:</strong> {review.behavior}</li>
              <li><strong>Service Again:</strong> {review.serviceAgain}</li>
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ReviewForm;