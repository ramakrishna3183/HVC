'use client';

import { useSession } from 'next-auth/react';
import { 
  trackDashboardClick, 
  trackDashboardCardView, 
  trackDashboardCardClick,
  trackButtonClick,
  trackFormSubmit,
  trackFormEdit,
  trackModalOpen,
  trackModalClose,
  trackSearchPerformed,
  trackFilterApplied,
  trackSortApplied,
  trackTopicView,
  trackTopicClick,
  trackDataRefresh,
  trackReportGenerate,
  trackReportView,
  trackReportDownload,
  trackAnalyticsView,
  trackUserInteraction,
  trackErrorEncountered,
  getCurrentSessionInfo
} from './activityTracker';

// Custom hook for comprehensive activity tracking
export const useActivityTracking = () => {
  const { data: session } = useSession();

  const getCurrentUser = () => {
    if (session?.user) {
      return {
        userId: session.user.id || session.user.email,
        username: session.user.username || session.user.name
      };
    }
    
    // Fallback to session storage
    const sessionInfo = getCurrentSessionInfo();
    return sessionInfo.currentUser || { userId: null, username: null };
  };

  const trackActivity = async (trackingFunction, ...args) => {
    try {
      const user = getCurrentUser();
      if (user.userId && user.username) {
        await trackingFunction(user.userId, user.username, ...args);
      }
    } catch (error) {
      console.warn('⚠️ Failed to track activity:', error);
    }
  };

  return {
    // Dashboard tracking
    trackDashboardClick: (elementType, elementId, elementName) => 
      trackActivity(trackDashboardClick, elementType, elementId, elementName),
    
    trackDashboardCardView: (cardType, cardId) => 
      trackActivity(trackDashboardCardView, cardType, cardId),
    
    trackDashboardCardClick: (cardType, cardId, cardName) => 
      trackActivity(trackDashboardCardClick, cardType, cardId, cardName),

    // Button and form tracking
    trackButtonClick: (buttonId, buttonText, page) => 
      trackActivity(trackButtonClick, buttonId, buttonText, page),
    
    trackFormSubmit: (formType, formId, page) => 
      trackActivity(trackFormSubmit, formType, formId, page),
    
    trackFormEdit: (formType, formId, fieldName, page) => 
      trackActivity(trackFormEdit, formType, formId, fieldName, page),

    // Modal tracking
    trackModalOpen: (modalType, modalId, page) => 
      trackActivity(trackModalOpen, modalType, modalId, page),
    
    trackModalClose: (modalType, modalId, page) => 
      trackActivity(trackModalClose, modalType, modalId, page),

    // Search and filter tracking
    trackSearchPerformed: (searchTerm, searchType, page) => 
      trackActivity(trackSearchPerformed, searchTerm, searchType, page),
    
    trackFilterApplied: (filterType, filterValue, page) => 
      trackActivity(trackFilterApplied, filterType, filterValue, page),
    
    trackSortApplied: (sortField, sortDirection, page) => 
      trackActivity(trackSortApplied, sortField, sortDirection, page),

    // Topic tracking
    trackTopicView: (topicId, topicName, page) => 
      trackActivity(trackTopicView, topicId, topicName, page),
    
    trackTopicClick: (topicId, topicName, page) => 
      trackActivity(trackTopicClick, topicId, topicName, page),

    // Data and report tracking
    trackDataRefresh: (dataType, page) => 
      trackActivity(trackDataRefresh, dataType, page),
    
    trackReportGenerate: (reportType, reportId, page) => 
      trackActivity(trackReportGenerate, reportType, reportId, page),
    
    trackReportView: (reportType, reportId, page) => 
      trackActivity(trackReportView, reportType, reportId, page),
    
    trackReportDownload: (reportType, reportId, page) => 
      trackActivity(trackReportDownload, reportType, reportId, page),
    
    trackAnalyticsView: (analyticsType, page) => 
      trackActivity(trackAnalyticsView, analyticsType, page),

    // General interaction tracking
    trackUserInteraction: (interactionType, interactionDetails, page) => 
      trackActivity(trackUserInteraction, interactionType, interactionDetails, page),
    
    trackErrorEncountered: (errorType, errorMessage, page) => 
      trackActivity(trackErrorEncountered, errorType, errorMessage, page),

    // Get current user info
    getCurrentUser
  };
};

// Higher-order component for automatic activity tracking
export const withActivityTracking = (WrappedComponent, componentName) => {
  return function ActivityTrackedComponent(props) {
    const activityTracking = useActivityTracking();

    // Track component mount
    React.useEffect(() => {
      activityTracking.trackUserInteraction('component_mount', {
        componentName,
        mountTime: new Date().toISOString()
      }, componentName);
    }, []);

    return <WrappedComponent {...props} activityTracking={activityTracking} />;
  };
};

// Utility function to create click handlers with activity tracking
export const createTrackedClickHandler = (activityTracking, buttonId, buttonText, page, onClick) => {
  return async (event) => {
    // Track the click
    await activityTracking.trackButtonClick(buttonId, buttonText, page);
    
    // Execute the original click handler
    if (onClick) {
      onClick(event);
    }
  };
};

// Utility function to create form submission handlers with activity tracking
export const createTrackedFormHandler = (activityTracking, formType, formId, page, onSubmit) => {
  return async (event) => {
    // Track the form submission
    await activityTracking.trackFormSubmit(formType, formId, page);
    
    // Execute the original form handler
    if (onSubmit) {
      onSubmit(event);
    }
  };
};

// Utility function to create search handlers with activity tracking
export const createTrackedSearchHandler = (activityTracking, searchType, page, onSearch) => {
  return async (searchTerm) => {
    // Track the search
    await activityTracking.trackSearchPerformed(searchTerm, searchType, page);
    
    // Execute the original search handler
    if (onSearch) {
      onSearch(searchTerm);
    }
  };
};

// Utility function to create filter handlers with activity tracking
export const createTrackedFilterHandler = (activityTracking, filterType, page, onFilter) => {
  return async (filterValue) => {
    // Track the filter application
    await activityTracking.trackFilterApplied(filterType, filterValue, page);
    
    // Execute the original filter handler
    if (onFilter) {
      onFilter(filterValue);
    }
  };
};

export default useActivityTracking;
