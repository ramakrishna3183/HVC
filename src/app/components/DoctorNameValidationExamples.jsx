'use client';

import React, { useState } from 'react';
import { 
  trackThumbnailCreate,
  trackThumbnailView,
  trackThumbnailEdit,
  trackTopicView,
  trackTopicClick,
  trackQuestionView,
  trackQuestionInteraction,
  trackWorkflowStep,
  trackWorkflowStepCompleteEnhanced,
  getCurrentSessionInfo 
} from '../utils/activityTracker';

// Example component showing proper doctor name handling for thumbnail creation
const ThumbnailCreationExample = () => {
  const [doctorName, setDoctorName] = useState('');
  const [thumbnailData, setThumbnailData] = useState({
    fileName: '',
    fileSize: 0,
    fileType: '',
    language: 'English',
    department: 'Cardiology'
  });

  const handleCreateThumbnail = async () => {
    if (!doctorName.trim()) {
      alert('Please enter a valid doctor name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        const thumbnailId = `thumb_${Date.now()}`;
        
        // Track thumbnail creation with proper doctor name
        await trackThumbnailCreate(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          thumbnailId,
          doctorName.trim(), // Ensure trimmed doctor name
          {
            fileName: thumbnailData.fileName,
            fileSize: thumbnailData.fileSize,
            fileType: thumbnailData.fileType,
            language: thumbnailData.language,
            department: thumbnailData.department
          }
        );
        
        console.log(`✅ Thumbnail created for ${doctorName.trim()}`);
        alert(`Thumbnail created successfully for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to create thumbnail:', error);
      alert('Failed to create thumbnail');
    }
  };

  const handleViewThumbnail = async () => {
    if (!doctorName.trim()) {
      alert('Please enter a valid doctor name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        const thumbnailId = `thumb_${Date.now()}`;
        
        // Track thumbnail view with proper doctor name
        await trackThumbnailView(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          thumbnailId,
          doctorName.trim(),
          {
            fileName: thumbnailData.fileName,
            language: thumbnailData.language,
            department: thumbnailData.department,
            duration: 5000 // 5 seconds view duration
          }
        );
        
        console.log(`✅ Thumbnail viewed for ${doctorName.trim()}`);
        alert(`Thumbnail viewed for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to view thumbnail:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Thumbnail Creation Example</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Doctor Name (Required)
          </label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Enter doctor name (e.g., Dr. Smith, Dr. Johnson)"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            required
          />
          <p className="text-xs text-gray-500 mt-1">
            Enter a valid doctor name. Invalid names will be rejected.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">File Name</label>
            <input
              type="text"
              value={thumbnailData.fileName}
              onChange={(e) => setThumbnailData({...thumbnailData, fileName: e.target.value})}
              placeholder="thumbnail.jpg"
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">File Size (bytes)</label>
            <input
              type="number"
              value={thumbnailData.fileSize}
              onChange={(e) => setThumbnailData({...thumbnailData, fileSize: parseInt(e.target.value) || 0})}
              placeholder="1024000"
              className="w-full p-2 border border-gray-300 rounded-md"
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleCreateThumbnail}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            Create Thumbnail
          </button>
          <button
            onClick={handleViewThumbnail}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
          >
            View Thumbnail
          </button>
        </div>
      </div>
    </div>
  );
};

// Example component for topic tracking
const TopicTrackingExample = () => {
  const [doctorName, setDoctorName] = useState('');
  const [topicName, setTopicName] = useState('');

  const handleTopicView = async () => {
    if (!doctorName.trim() || !topicName.trim()) {
      alert('Please enter both doctor name and topic name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackTopicView(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'topic-001',
          topicName.trim(),
          doctorName.trim(),
          'thumbnail'
        );
        
        console.log(`✅ Topic viewed: ${topicName.trim()} for ${doctorName.trim()}`);
        alert(`Topic "${topicName.trim()}" viewed for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track topic view:', error);
    }
  };

  const handleTopicClick = async () => {
    if (!doctorName.trim() || !topicName.trim()) {
      alert('Please enter both doctor name and topic name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackTopicClick(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'topic-001',
          topicName.trim(),
          doctorName.trim(),
          'thumbnail'
        );
        
        console.log(`✅ Topic clicked: ${topicName.trim()} for ${doctorName.trim()}`);
        alert(`Topic "${topicName.trim()}" clicked for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track topic click:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Topic Tracking Example</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Doctor Name</label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Enter doctor name"
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Topic Name</label>
          <input
            type="text"
            value={topicName}
            onChange={(e) => setTopicName(e.target.value)}
            placeholder="Enter topic name"
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleTopicView}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            View Topic
          </button>
          <button
            onClick={handleTopicClick}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
          >
            Click Topic
          </button>
        </div>
      </div>
    </div>
  );
};

// Example component for question tracking
const QuestionTrackingExample = () => {
  const [doctorName, setDoctorName] = useState('');
  const [questionName, setQuestionName] = useState('');

  const handleQuestionView = async () => {
    if (!doctorName.trim() || !questionName.trim()) {
      alert('Please enter both doctor name and question name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackQuestionView(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'q-001',
          questionName.trim(),
          doctorName.trim(),
          'question-table'
        );
        
        console.log(`✅ Question viewed: ${questionName.trim()} for ${doctorName.trim()}`);
        alert(`Question "${questionName.trim()}" viewed for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track question view:', error);
    }
  };

  const handleQuestionAnswer = async () => {
    if (!doctorName.trim() || !questionName.trim()) {
      alert('Please enter both doctor name and question name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackQuestionInteraction(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'q-001',
          questionName.trim(),
          doctorName.trim(),
          'answer',
          { answer: 'User provided answer', timestamp: new Date().toISOString() }
        );
        
        console.log(`✅ Question answered: ${questionName.trim()} for ${doctorName.trim()}`);
        alert(`Question "${questionName.trim()}" answered for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track question answer:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Question Tracking Example</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Doctor Name</label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Enter doctor name"
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Question Name</label>
          <input
            type="text"
            value={questionName}
            onChange={(e) => setQuestionName(e.target.value)}
            placeholder="Enter question name"
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleQuestionView}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            View Question
          </button>
          <button
            onClick={handleQuestionAnswer}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
          >
            Answer Question
          </button>
        </div>
      </div>
    </div>
  );
};

// Example component for workflow step tracking
const WorkflowStepTrackingExample = () => {
  const [doctorName, setDoctorName] = useState('');
  const [stepNumber, setStepNumber] = useState(1);
  const [stepName, setStepName] = useState('');

  const handleStepComplete = async () => {
    if (!doctorName.trim() || !stepName.trim()) {
      alert('Please enter both doctor name and step name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackWorkflowStepCompleteEnhanced(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'schedule-001',
          doctorName.trim(),
          stepNumber,
          stepName.trim(),
          30000, // 30 seconds duration
          { validation: 'Step completed successfully' }
        );
        
        console.log(`✅ Workflow step completed: Step ${stepNumber} for ${doctorName.trim()}`);
        alert(`Step ${stepNumber}: "${stepName.trim()}" completed for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track workflow step completion:', error);
    }
  };

  const handleStepStart = async () => {
    if (!doctorName.trim() || !stepName.trim()) {
      alert('Please enter both doctor name and step name');
      return;
    }

    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        await trackWorkflowStep(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          'schedule-001',
          doctorName.trim(),
          stepNumber,
          stepName.trim(),
          'start',
          { notes: `Started step ${stepNumber}` }
        );
        
        console.log(`✅ Workflow step started: Step ${stepNumber} for ${doctorName.trim()}`);
        alert(`Step ${stepNumber}: "${stepName.trim()}" started for ${doctorName.trim()}`);
      }
    } catch (error) {
      console.error('❌ Failed to track workflow step start:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h3 className="text-lg font-semibold mb-4">Workflow Step Tracking Example</h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Doctor Name</label>
          <input
            type="text"
            value={doctorName}
            onChange={(e) => setDoctorName(e.target.value)}
            placeholder="Enter doctor name"
            className="w-full p-2 border border-gray-300 rounded-md"
            required
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Step Number</label>
            <select
              value={stepNumber}
              onChange={(e) => setStepNumber(parseInt(e.target.value))}
              className="w-full p-2 border border-gray-300 rounded-md"
            >
              {[1, 2, 3, 4, 5, 6, 7].map(num => (
                <option key={num} value={num}>Step {num}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Step Name</label>
            <input
              type="text"
              value={stepName}
              onChange={(e) => setStepName(e.target.value)}
              placeholder="Enter step name"
              className="w-full p-2 border border-gray-300 rounded-md"
              required
            />
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleStepStart}
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
          >
            Start Step
          </button>
          <button
            onClick={handleStepComplete}
            className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition-colors"
          >
            Complete Step
          </button>
        </div>
      </div>
    </div>
  );
};

// Main example component
const DoctorNameValidationExamples = () => {
  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Doctor Name Validation Examples</h1>
      
      <div className="mb-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <h2 className="text-lg font-semibold text-yellow-800 mb-2">⚠️ Important Notes:</h2>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li>• All tracking functions now validate doctor names before recording activities</li>
          <li>• Invalid doctor names (empty, null, "unknown", etc.) will be rejected</li>
          <li>• Activities without valid doctor names will not be tracked</li>
          <li>• Doctor names are automatically cleaned and formatted</li>
          <li>• The system will show "(Doctor info unavailable)" instead of "Unknown Doctor"</li>
        </ul>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ThumbnailCreationExample />
        <TopicTrackingExample />
        <QuestionTrackingExample />
        <WorkflowStepTrackingExample />
      </div>

      <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h2 className="text-lg font-semibold text-blue-800 mb-2">✅ Benefits:</h2>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• No more "Unknown Doctor" entries in activity logs</li>
          <li>• Clean, professional activity descriptions</li>
          <li>• Automatic validation prevents invalid data</li>
          <li>• Better data quality and reporting</li>
          <li>• Improved user experience with clear feedback</li>
        </ul>
      </div>
    </div>
  );
};

export default DoctorNameValidationExamples;
