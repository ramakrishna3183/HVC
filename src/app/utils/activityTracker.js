// Utility function to track user activities
export const trackUserActivity = async (activityData) => {
  try {
    const response = await fetch('/api/user-activity', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...activityData,
        timestamp: new Date().toISOString(),
        sessionId: typeof window !== 'undefined' ? sessionStorage.getItem('sessionId') : null
      }),
    });

    if (!response.ok) {
      console.warn('⚠️ Failed to track user activity:', response.status);
    }
  } catch (error) {
    console.warn('⚠️ Error tracking user activity:', error);
  }
};

// Utility function to track schedule activities with doctor name validation
export const trackScheduleActivity = async (scheduleData) => {
  // Validate doctor name if present
  if (scheduleData.doctorName) {
    const validatedDoctorName = validateAndCleanDoctorName(scheduleData.doctorName);
    if (!validatedDoctorName) {
      console.warn('⚠️ trackScheduleActivity: No valid doctor name provided, skipping tracking');
      return;
    }
    scheduleData.doctorName = validatedDoctorName;
    scheduleData.details = {
      ...scheduleData.details,
      originalDoctorName: scheduleData.doctorName,
      validatedDoctorName
    };
  }
  
  try {
    const response = await fetch('/api/schedule-activity', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...scheduleData,
        timestamp: new Date().toISOString(),
        sessionId: typeof window !== 'undefined' ? sessionStorage.getItem('sessionId') : null
      }),
    });

    if (!response.ok) {
      console.warn('⚠️ Failed to track schedule activity:', response.status);
    }
  } catch (error) {
    console.warn('⚠️ Error tracking schedule activity:', error);
  }
};

// Track login activity
export const trackLogin = async (userId, username) => {
  await trackUserActivity({
    userId,
    username,
    action: 'login',
    details: {
      loginTime: new Date().toISOString(),
      userAgent: typeof window !== 'undefined' ? navigator.userAgent : null
    }
  });
};

// Track logout activity with comprehensive session information
export const trackLogout = async (userId, username, sessionData = {}) => {
  // Use session data passed from the logout function instead of trying to get it from storage
  const sessionDuration = sessionData.sessionDuration || 0;
  const sessionId = sessionData.sessionId || null;
  const sessionStart = sessionData.sessionStart || null;
  
  await trackUserActivity({
    userId,
    username,
    action: 'logout',
    details: {
      logoutTime: new Date().toISOString(),
      sessionDuration,
      sessionId,
      sessionStart,
      totalActivities: sessionData.totalActivities || 0,
      pagesVisited: sessionData.pagesVisited || [],
      thumbnailsViewed: sessionData.thumbnailsViewed || [],
      schedulesCompleted: sessionData.schedulesCompleted || [],
      workflowStepsCompleted: sessionData.workflowStepsCompleted || [],
      questionsViewed: sessionData.questionsViewed || [],
      topicsViewed: sessionData.topicsViewed || [],
      reportsGenerated: sessionData.reportsGenerated || [],
      errorsEncountered: sessionData.errorsEncountered || [],
      lastActivity: sessionData.lastActivity || null,
      logoutReason: sessionData.logoutReason || 'User initiated',
      deviceInfo: sessionData.deviceInfo || {},
      browserInfo: sessionData.browserInfo || {},
      ipAddress: sessionData.ipAddress || null,
      userAgent: sessionData.userAgent || null
    }
  });
};

// Track page navigation
export const trackPageNavigation = async (userId, username, toPage, fromPage = null) => {
  await trackUserActivity({
    userId,
    username,
    action: 'page_navigation',
    details: {
      toPage,
      fromPage,
      navigationTime: new Date().toISOString()
    }
  });
};

// Track dashboard access
export const trackDashboardAccess = async (userId, username) => {
  await trackUserActivity({
    userId,
    username,
    action: 'dashboard_access',
    details: {
      accessTime: new Date().toISOString()
    }
  });
};

// Track dashboard clicks and interactions
export const trackDashboardClick = async (userId, username, elementType, elementId, elementName) => {
  await trackUserActivity({
    userId,
    username,
    action: 'dashboard_click',
    details: {
      elementType,
      elementId,
      elementName,
      clickTime: new Date().toISOString(),
      page: 'dashboard'
    }
  });
};

// Track dashboard card views
export const trackDashboardCardView = async (userId, username, cardType, cardId) => {
  await trackUserActivity({
    userId,
    username,
    action: 'dashboard_card_view',
    details: {
      cardType,
      cardId,
      viewTime: new Date().toISOString(),
      page: 'dashboard'
    }
  });
};

// Track dashboard card clicks
export const trackDashboardCardClick = async (userId, username, cardType, cardId, cardName) => {
  await trackUserActivity({
    userId,
    username,
    action: 'dashboard_card_click',
    details: {
      cardType,
      cardId,
      cardName,
      clickTime: new Date().toISOString(),
      page: 'dashboard'
    }
  });
};

// Track button clicks
export const trackButtonClick = async (userId, username, buttonId, buttonText, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'button_click',
    details: {
      buttonId,
      buttonText,
      page,
      clickTime: new Date().toISOString()
    }
  });
};

// Track form submissions
export const trackFormSubmit = async (userId, username, formType, formId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'form_submit',
    details: {
      formType,
      formId,
      page,
      submitTime: new Date().toISOString()
    }
  });
};

// Track form edits
export const trackFormEdit = async (userId, username, formType, formId, fieldName, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'form_edit',
    details: {
      formType,
      formId,
      fieldName,
      page,
      editTime: new Date().toISOString()
    }
  });
};

// Track modal interactions
export const trackModalOpen = async (userId, username, modalType, modalId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'modal_open',
    details: {
      modalType,
      modalId,
      page,
      openTime: new Date().toISOString()
    }
  });
};

export const trackModalClose = async (userId, username, modalType, modalId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'modal_close',
    details: {
      modalType,
      modalId,
      page,
      closeTime: new Date().toISOString()
    }
  });
};

// Track search activities
export const trackSearchPerformed = async (userId, username, searchTerm, searchType, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'search_performed',
    details: {
      searchTerm,
      searchType,
      page,
      searchTime: new Date().toISOString()
    }
  });
};

// Track filter applications
export const trackFilterApplied = async (userId, username, filterType, filterValue, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'filter_applied',
    details: {
      filterType,
      filterValue,
      page,
      filterTime: new Date().toISOString()
    }
  });
};

// Track sort applications
export const trackSortApplied = async (userId, username, sortField, sortDirection, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'sort_applied',
    details: {
      sortField,
      sortDirection,
      page,
      sortTime: new Date().toISOString()
    }
  });
};

// Track topic views with doctor information and validation
export const trackTopicView = async (userId, username, topicId, topicName, doctorName, page) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackTopicView: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackUserActivity({
    userId,
    username,
    action: 'topic_view',
    details: {
      topicId,
      topicName,
      doctorName: validatedDoctorName,
      page,
      viewTime: new Date().toISOString()
    }
  });
};

// Track topic clicks with doctor information and validation
export const trackTopicClick = async (userId, username, topicId, topicName, doctorName, page) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackTopicClick: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackUserActivity({
    userId,
    username,
    action: 'topic_click',
    details: {
      topicId,
      topicName,
      doctorName: validatedDoctorName,
      page,
      clickTime: new Date().toISOString()
    }
  });
};

// Track question views with doctor information and validation
export const trackQuestionView = async (userId, username, questionId, questionName, doctorName, page) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackQuestionView: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackUserActivity({
    userId,
    username,
    action: 'question_view',
    details: {
      questionId,
      questionName,
      doctorName: validatedDoctorName,
      page,
      viewTime: new Date().toISOString()
    }
  });
};

// Track question interactions with doctor information and validation
export const trackQuestionInteraction = async (userId, username, questionId, questionName, doctorName, action, details = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackQuestionInteraction: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackUserActivity({
    userId,
    username,
    action: `question_${action}`,
    details: {
      questionId,
      questionName,
      doctorName: validatedDoctorName,
      ...details,
      interactionTime: new Date().toISOString()
    }
  });
};

// Track data refresh
export const trackDataRefresh = async (userId, username, dataType, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'data_refresh',
    details: {
      dataType,
      page,
      refreshTime: new Date().toISOString()
    }
  });
};

// Track report generation
export const trackReportGenerate = async (userId, username, reportType, reportId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'report_generate',
    details: {
      reportType,
      reportId,
      page,
      generateTime: new Date().toISOString()
    }
  });
};

// Track report view
export const trackReportView = async (userId, username, reportType, reportId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'report_view',
    details: {
      reportType,
      reportId,
      page,
      viewTime: new Date().toISOString()
    }
  });
};

// Track report download
export const trackReportDownload = async (userId, username, reportType, reportId, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'report_download',
    details: {
      reportType,
      reportId,
      page,
      downloadTime: new Date().toISOString()
    }
  });
};

// Track analytics view
export const trackAnalyticsView = async (userId, username, analyticsType, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'analytics_view',
    details: {
      analyticsType,
      page,
      viewTime: new Date().toISOString()
    }
  });
};

// Track user interaction
export const trackUserInteraction = async (userId, username, interactionType, interactionDetails, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'user_interaction',
    details: {
      interactionType,
      ...interactionDetails,
      page,
      interactionTime: new Date().toISOString()
    }
  });
};

// Track error encounters
export const trackErrorEncountered = async (userId, username, errorType, errorMessage, page) => {
  await trackUserActivity({
    userId,
    username,
    action: 'error_encountered',
    details: {
      errorType,
      errorMessage,
      page,
      errorTime: new Date().toISOString()
    }
  });
};

// Track schedule start
export const trackScheduleStart = async (userId, username, scheduleId, doctorName, stepNumber = null, stepName = null) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'schedule_start',
    details: {
      startTime: new Date().toISOString(),
      stepNumber,
      stepName
    },
    stepNumber,
    stepName,
    status: 'in_progress'
  });
};

// Track schedule continue
export const trackScheduleContinue = async (userId, username, scheduleId, doctorName, stepNumber = null, stepName = null) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'schedule_continue',
    details: {
      continueTime: new Date().toISOString(),
      stepNumber,
      stepName
    },
    stepNumber,
    stepName,
    status: 'in_progress'
  });
};

// Track workflow step start
export const trackWorkflowStepStart = async (userId, username, scheduleId, doctorName, stepNumber, stepName) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_start',
    details: {
      stepStartTime: new Date().toISOString()
    },
    stepNumber,
    stepName,
    status: 'in_progress'
  });
};

// Track workflow step pause
export const trackWorkflowStepPause = async (userId, username, scheduleId, doctorName, stepNumber, stepName) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_pause',
    details: {
      stepPauseTime: new Date().toISOString()
    },
    stepNumber,
    stepName,
    status: 'paused'
  });
};

// Track workflow step resume
export const trackWorkflowStepResume = async (userId, username, scheduleId, doctorName, stepNumber, stepName) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_resume',
    details: {
      stepResumeTime: new Date().toISOString()
    },
    stepNumber,
    stepName,
    status: 'in_progress'
  });
};

// Track schedule completion
export const trackScheduleComplete = async (userId, username, scheduleId, doctorName, duration = 0, stepNumber = null, stepName = null) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'schedule_complete',
    details: {
      completionTime: new Date().toISOString(),
      totalDuration: duration,
      stepNumber,
      stepName
    },
    duration,
    stepNumber,
    stepName,
    status: 'completed'
  });
};

// Track workflow step completion
export const trackWorkflowStepComplete = async (userId, username, scheduleId, doctorName, stepNumber, stepName, duration = 0) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_complete',
    details: {
      stepCompletionTime: new Date().toISOString(),
      stepDuration: duration
    },
    stepNumber,
    stepName,
    duration,
    status: 'completed'
  });
};

// Track workflow step edit
export const trackWorkflowStepEdit = async (userId, username, scheduleId, doctorName, stepNumber, stepName, editReason = '') => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_edit',
    details: {
      editTime: new Date().toISOString(),
      editReason
    },
    stepNumber,
    stepName,
    status: 'in_progress',
    notes: editReason
  });
};

// Track specific workflow steps (1-7) with detailed information
export const trackWorkflowStep = async (userId, username, scheduleId, doctorName, stepNumber, stepName, action, details = {}) => {
  const stepActions = {
    'start': 'workflow_step_start',
    'complete': 'workflow_step_complete',
    'edit': 'workflow_step_edit',
    'pause': 'workflow_step_pause',
    'resume': 'workflow_step_resume',
    'skip': 'workflow_step_skip',
    'review': 'workflow_step_review'
  };

  const actionType = stepActions[action] || `workflow_step_${action}`;
  
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: actionType,
    details: {
      stepNumber,
      stepName,
      action,
      ...details,
      stepTime: new Date().toISOString()
    },
    stepNumber,
    stepName,
    status: action === 'complete' ? 'completed' : 'in_progress',
    notes: details.notes || `Step ${stepNumber}: ${stepName} - ${action}`
  });
};

// Track workflow step completion with enhanced validation
export const trackWorkflowStepCompleteEnhanced = async (userId, username, scheduleId, doctorName, stepNumber, stepName, duration = 0, validationData = {}) => {
  await trackScheduleActivity({
    userId,
    username,
    scheduleId,
    doctorName,
    action: 'workflow_step_complete',
    details: {
      stepCompletionTime: new Date().toISOString(),
      stepDuration: duration,
      validationData,
      isCompleted: true
    },
    stepNumber,
    stepName,
    duration,
    status: 'completed',
    notes: `Step ${stepNumber}: ${stepName} completed successfully`
  });
};

// Validate and clean doctor name
const validateAndCleanDoctorName = (doctorName) => {
  if (!doctorName) return null;
  
  // Clean up the doctor name
  let cleanedName = doctorName.toString().trim();
  
  // Remove common prefixes/suffixes that might cause issues
  cleanedName = cleanedName.replace(/^(Dr\.?\s*|Doctor\s*)/i, '');
  cleanedName = cleanedName.replace(/\s*\(.*?\)\s*$/, ''); // Remove parenthetical info
  
  // Check if it's a valid name (not just numbers or special characters)
  if (!cleanedName || cleanedName.length < 2 || /^[0-9\s\-_]+$/.test(cleanedName)) {
    return null;
  }
  
  // Check for invalid values
  const invalidValues = ['unknown', 'null', 'undefined', 'n/a', 'na', 'none', 'empty', 'test'];
  if (invalidValues.includes(cleanedName.toLowerCase())) {
    return null;
  }
  
  return cleanedName;
};

// Track thumbnail activities with enhanced doctor name validation
export const trackThumbnailActivity = async (userId, username, thumbnailId, doctorName, action, details = {}) => {
  // Validate and clean doctor name
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailActivity: No valid doctor name provided, skipping tracking');
    console.warn('⚠️ Original doctor name:', doctorName);
    return;
  }

  console.log('🔍 trackThumbnailActivity called with:', { userId, username, thumbnailId, doctorName: validatedDoctorName, action });
  
  try {
    const response = await fetch('/api/thumbnail-activity', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        userId,
        username,
        thumbnailId,
        doctorName: validatedDoctorName,
        action: `thumbnail_${action}`,
        details: {
          ...details,
          activityTime: new Date().toISOString(),
          thumbnailAction: action,
          originalDoctorName: doctorName, // Keep original for reference
          validatedDoctorName
        },
        timestamp: new Date().toISOString(),
        sessionId: typeof window !== 'undefined' ? sessionStorage.getItem('sessionId') : null,
        status: 'success',
        notes: `Thumbnail ${action}: ${details.description || ''}`,
        fileSize: details.fileSize || null,
        fileType: details.fileType || null,
        originalFileName: details.fileName || null,
        thumbnailUrl: details.thumbnailUrl || null,
        language: details.language || null,
        department: details.department || null
      }),
    });

    if (!response.ok) {
      console.warn('⚠️ Failed to track thumbnail activity:', response.status);
    } else {
      console.log(`✅ Thumbnail activity tracked: ${username} - ${action} for ${validatedDoctorName}`);
    }
  } catch (error) {
    console.warn('⚠️ Error tracking thumbnail activity:', error);
  }
};


// Track thumbnail upload with doctor name validation
export const trackThumbnailUpload = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailUpload: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'upload', {
    description: `Thumbnail uploaded for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    fileSize: thumbnailData.fileSize,
    fileType: thumbnailData.fileType,
    language: thumbnailData.language,
    department: thumbnailData.department,
    uploadTime: new Date().toISOString()
  });
};

// Track thumbnail delete with doctor name validation
export const trackThumbnailDelete = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailDelete: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'delete', {
    description: `Thumbnail deleted for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    deleteReason: thumbnailData.reason || 'User initiated deletion',
    language: thumbnailData.language,
    department: thumbnailData.department,
    deleteTime: new Date().toISOString()
  });
};

// Track thumbnail view with doctor name validation
export const trackThumbnailView = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailView: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'view', {
    description: `Thumbnail viewed for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    language: thumbnailData.language,
    department: thumbnailData.department,
    viewTime: new Date().toISOString(),
    viewDuration: thumbnailData.duration || 0
  });
};

// Track thumbnail edit with doctor name validation
export const trackThumbnailEdit = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailEdit: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'edit', {
    description: `Thumbnail edited for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    editType: thumbnailData.editType || 'modification',
    editDetails: thumbnailData.editDetails || '',
    language: thumbnailData.language,
    department: thumbnailData.department,
    editTime: new Date().toISOString()
  });
};

// Track thumbnail create with doctor name validation
export const trackThumbnailCreate = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailCreate: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'create', {
    description: `Thumbnail created for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    fileSize: thumbnailData.fileSize,
    fileType: thumbnailData.fileType,
    language: thumbnailData.language,
    department: thumbnailData.department,
    createTime: new Date().toISOString()
  });
};

// Track thumbnail update with doctor name validation
export const trackThumbnailUpdate = async (userId, username, thumbnailId, doctorName, thumbnailData = {}) => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailUpdate: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, 'update', {
    description: `Thumbnail updated for ${validatedDoctorName}`,
    fileName: thumbnailData.fileName,
    fileSize: thumbnailData.fileSize,
    fileType: thumbnailData.fileType,
    language: thumbnailData.language,
    department: thumbnailData.department,
    updateTime: new Date().toISOString(),
    previousValues: thumbnailData.previousValues || {},
    newValues: thumbnailData.newValues || {}
  });
};

// Track thumbnail approval/rejection with doctor name validation
export const trackThumbnailApproval = async (userId, username, thumbnailId, doctorName, isApproved, feedback = '') => {
  const validatedDoctorName = validateAndCleanDoctorName(doctorName);
  if (!validatedDoctorName) {
    console.warn('⚠️ trackThumbnailApproval: No valid doctor name provided, skipping tracking');
    return;
  }
  
  await trackThumbnailActivity(userId, username, thumbnailId, validatedDoctorName, isApproved ? 'approve' : 'reject', {
    description: `Thumbnail ${isApproved ? 'approved' : 'rejected'} for ${validatedDoctorName}`,
    feedback: feedback,
    decisionTime: new Date().toISOString(),
    decisionBy: username
  });
};

// Calculate session duration
const calculateSessionDuration = () => {
  const sessionStart = sessionStorage.getItem('sessionStart');
  if (!sessionStart) return 0;
  
  const startTime = new Date(sessionStart);
  const endTime = new Date();
  return endTime.getTime() - startTime.getTime();
};

// Initialize session tracking with comprehensive data collection
export const initializeSessionTracking = (userId, username) => {
  if (typeof window !== 'undefined') {
    const sessionId = `${userId}_${Date.now()}`;
    const sessionStart = new Date().toISOString();
    
    sessionStorage.setItem('sessionId', sessionId);
    sessionStorage.setItem('sessionStart', sessionStart);
    sessionStorage.setItem('currentUser', JSON.stringify({ userId, username }));
    
    // Initialize session data tracking
    const sessionData = {
      totalActivities: 0,
      pagesVisited: [],
      thumbnailsViewed: [],
      schedulesCompleted: [],
      workflowStepsCompleted: [],
      questionsViewed: [],
      topicsViewed: [],
      reportsGenerated: [],
      errorsEncountered: [],
      lastActivity: null,
      deviceInfo: {
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        userAgent: navigator.userAgent,
        language: navigator.language,
        platform: navigator.platform
      },
      browserInfo: {
        name: getBrowserName(),
        version: getBrowserVersion(),
        cookieEnabled: navigator.cookieEnabled,
        onlineStatus: navigator.onLine
      }
    };
    
    sessionStorage.setItem('sessionData', JSON.stringify(sessionData));
  }
};

// Helper function to get browser name
const getBrowserName = () => {
  const userAgent = navigator.userAgent;
  if (userAgent.includes('Chrome')) return 'Chrome';
  if (userAgent.includes('Firefox')) return 'Firefox';
  if (userAgent.includes('Safari')) return 'Safari';
  if (userAgent.includes('Edge')) return 'Edge';
  if (userAgent.includes('Opera')) return 'Opera';
  return 'Unknown';
};

// Helper function to get browser version
const getBrowserVersion = () => {
  const userAgent = navigator.userAgent;
  const match = userAgent.match(/(Chrome|Firefox|Safari|Edge|Opera)\/(\d+\.\d+)/);
  return match ? match[2] : 'Unknown';
};

// Update session data
export const updateSessionData = (dataType, data) => {
  if (typeof window !== 'undefined') {
    const sessionData = JSON.parse(sessionStorage.getItem('sessionData') || '{}');
    
    switch (dataType) {
      case 'page_visit':
        sessionData.pagesVisited.push({
          page: data.page,
          timestamp: new Date().toISOString(),
          fromPage: data.fromPage
        });
        break;
      case 'thumbnail_view':
        sessionData.thumbnailsViewed.push({
          thumbnailId: data.thumbnailId,
          doctorName: data.doctorName,
          timestamp: new Date().toISOString()
        });
        break;
      case 'schedule_complete':
        sessionData.schedulesCompleted.push({
          scheduleId: data.scheduleId,
          doctorName: data.doctorName,
          timestamp: new Date().toISOString()
        });
        break;
      case 'workflow_step_complete':
        sessionData.workflowStepsCompleted.push({
          stepNumber: data.stepNumber,
          stepName: data.stepName,
          doctorName: data.doctorName,
          timestamp: new Date().toISOString()
        });
        break;
      case 'question_view':
        sessionData.questionsViewed.push({
          questionId: data.questionId,
          questionName: data.questionName,
          doctorName: data.doctorName,
          timestamp: new Date().toISOString()
        });
        break;
      case 'topic_view':
        sessionData.topicsViewed.push({
          topicId: data.topicId,
          topicName: data.topicName,
          doctorName: data.doctorName,
          timestamp: new Date().toISOString()
        });
        break;
      case 'report_generate':
        sessionData.reportsGenerated.push({
          reportType: data.reportType,
          reportId: data.reportId,
          timestamp: new Date().toISOString()
        });
        break;
      case 'error':
        sessionData.errorsEncountered.push({
          errorType: data.errorType,
          errorMessage: data.errorMessage,
          timestamp: new Date().toISOString()
        });
        break;
    }
    
    sessionData.totalActivities++;
    sessionData.lastActivity = new Date().toISOString();
    
    sessionStorage.setItem('sessionData', JSON.stringify(sessionData));
  }
};

// Get comprehensive session data for logout
export const getSessionDataForLogout = () => {
  if (typeof window !== 'undefined') {
    const sessionData = JSON.parse(sessionStorage.getItem('sessionData') || '{}');
    const sessionId = sessionStorage.getItem('sessionId');
    const sessionStart = sessionStorage.getItem('sessionStart');
    
    return {
      ...sessionData,
      sessionId,
      sessionStart,
      sessionDuration: calculateSessionDuration(),
      logoutReason: 'User initiated',
      deviceInfo: sessionData.deviceInfo || {},
      browserInfo: sessionData.browserInfo || {}
    };
  }
  return {};
};

// Get current session info
export const getCurrentSessionInfo = () => {
  if (typeof window !== 'undefined') {
    return {
      sessionId: sessionStorage.getItem('sessionId'),
      sessionStart: sessionStorage.getItem('sessionStart'),
      currentUser: JSON.parse(sessionStorage.getItem('currentUser') || '{}')
    };
  }
  return {};
};
