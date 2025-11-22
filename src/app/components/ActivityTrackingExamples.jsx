'use client';

import React from 'react';
import { 
  trackTopicView, 
  trackTopicClick, 
  trackQuestionView, 
  trackQuestionInteraction,
  trackWorkflowStep,
  trackWorkflowStepCompleteEnhanced,
  updateSessionData,
  getCurrentSessionInfo 
} from '../utils/activityTracker';

// Example component for thumbnail section with topic tracking
const ThumbnailTopicViewer = ({ topicId, topicName, doctorName }) => {
  const handleTopicView = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track topic view with doctor information
        await trackTopicView(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          topicId,
          topicName,
          doctorName,
          'thumbnail'
        );
        
        // Update session data
        updateSessionData('topic_view', {
          topicId,
          topicName,
          doctorName
        });
        
        console.log(`✅ Topic view tracked: ${topicName} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track topic view:', error);
    }
  };

  const handleTopicClick = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track topic click with doctor information
        await trackTopicClick(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          topicId,
          topicName,
          doctorName,
          'thumbnail'
        );
        
        console.log(`✅ Topic click tracked: ${topicName} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track topic click:', error);
    }
  };

  return (
    <div className="topic-viewer">
      <h3>Topic: {topicName}</h3>
      <p>Doctor: {doctorName}</p>
      
      <div className="actions">
        <button 
          onClick={handleTopicView}
          className="btn btn-primary"
        >
          View Topic
        </button>
        
        <button 
          onClick={handleTopicClick}
          className="btn btn-secondary"
        >
          Click Topic
        </button>
      </div>
    </div>
  );
};

// Example component for schedule page with workflow step tracking
const ScheduleWorkflowStep = ({ stepNumber, stepName, doctorName, scheduleId }) => {
  const handleStepStart = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track workflow step start
        await trackWorkflowStep(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          scheduleId,
          doctorName,
          stepNumber,
          stepName,
          'start',
          { notes: `Started step ${stepNumber}` }
        );
        
        console.log(`✅ Workflow step start tracked: Step ${stepNumber} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track workflow step start:', error);
    }
  };

  const handleStepComplete = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track workflow step completion
        await trackWorkflowStepComplete(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          scheduleId,
          doctorName,
          stepNumber,
          stepName,
          30000, // 30 seconds duration
          { validation: 'Step completed successfully' }
        );
        
        // Update session data
        updateSessionData('workflow_step_complete', {
          stepNumber,
          stepName,
          doctorName
        });
        
        console.log(`✅ Workflow step completion tracked: Step ${stepNumber} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track workflow step completion:', error);
    }
  };

  const handleStepEdit = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track workflow step edit
        await trackWorkflowStep(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          scheduleId,
          doctorName,
          stepNumber,
          stepName,
          'edit',
          { editReason: 'User made changes to step data' }
        );
        
        console.log(`✅ Workflow step edit tracked: Step ${stepNumber} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track workflow step edit:', error);
    }
  };

  return (
    <div className="workflow-step">
      <h4>Step {stepNumber}: {stepName}</h4>
      <p>Doctor: {doctorName}</p>
      
      <div className="step-actions">
        <button 
          onClick={handleStepStart}
          className="btn btn-success"
        >
          Start Step
        </button>
        
        <button 
          onClick={handleStepComplete}
          className="btn btn-primary"
        >
          Complete Step
        </button>
        
        <button 
          onClick={handleStepEdit}
          className="btn btn-warning"
        >
          Edit Step
        </button>
      </div>
    </div>
  );
};

// Example component for question table with question view tracking
const QuestionTableViewer = ({ questionId, questionName, doctorName }) => {
  const handleQuestionView = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track question view with doctor information
        await trackQuestionView(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          questionId,
          questionName,
          doctorName,
          'question-table'
        );
        
        // Update session data
        updateSessionData('question_view', {
          questionId,
          questionName,
          doctorName
        });
        
        console.log(`✅ Question view tracked: ${questionName} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track question view:', error);
    }
  };

  const handleQuestionAnswer = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track question answer
        await trackQuestionInteraction(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          questionId,
          questionName,
          doctorName,
          'answer',
          { answer: 'User provided answer', timestamp: new Date().toISOString() }
        );
        
        console.log(`✅ Question answer tracked: ${questionName} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track question answer:', error);
    }
  };

  const handleQuestionEdit = async () => {
    try {
      const sessionInfo = getCurrentSessionInfo();
      if (sessionInfo.currentUser) {
        // Track question edit
        await trackQuestionInteraction(
          sessionInfo.currentUser.userId,
          sessionInfo.currentUser.username,
          questionId,
          questionName,
          doctorName,
          'edit',
          { editReason: 'User modified question data' }
        );
        
        console.log(`✅ Question edit tracked: ${questionName} for ${doctorName}`);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track question edit:', error);
    }
  };

  return (
    <div className="question-table-row">
      <div className="question-info">
        <h4>{questionName}</h4>
        <p>Doctor: {doctorName}</p>
      </div>
      
      <div className="question-actions">
        <button 
          onClick={handleQuestionView}
          className="btn btn-info"
        >
          View Question
        </button>
        
        <button 
          onClick={handleQuestionAnswer}
          className="btn btn-success"
        >
          Answer Question
        </button>
        
        <button 
          onClick={handleQuestionEdit}
          className="btn btn-warning"
        >
          Edit Question
        </button>
      </div>
    </div>
  );
};

// Example usage component
const ActivityTrackingExamples = () => {
  return (
    <div className="activity-tracking-examples">
      <h2>Activity Tracking Examples</h2>
      
      {/* Thumbnail Topic Tracking */}
      <section className="mb-6">
        <h3>Thumbnail Section - Topic Tracking</h3>
        <ThumbnailTopicViewer 
          topicId="topic-001"
          topicName="Healthcare Trends"
          doctorName="Dr. Smith"
        />
      </section>
      
      {/* Schedule Workflow Step Tracking */}
      <section className="mb-6">
        <h3>Schedule Page - Workflow Step Tracking</h3>
        <div className="workflow-steps">
          {[1, 2, 3, 4, 5, 6, 7].map(stepNumber => (
            <ScheduleWorkflowStep
              key={stepNumber}
              stepNumber={stepNumber}
              stepName={`Step ${stepNumber} Name`}
              doctorName="Dr. Johnson"
              scheduleId="schedule-001"
            />
          ))}
        </div>
      </section>
      
      {/* Question Table Tracking */}
      <section className="mb-6">
        <h3>Question Table - Question View Tracking</h3>
        <div className="question-table">
          <QuestionTableViewer
            questionId="q-001"
            questionName="Patient Assessment Questions"
            doctorName="Dr. Williams"
          />
          <QuestionTableViewer
            questionId="q-002"
            questionName="Treatment Planning Questions"
            doctorName="Dr. Brown"
          />
        </div>
      </section>
    </div>
  );
};

export default ActivityTrackingExamples;
