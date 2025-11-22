'use client';

import React, { useState, useEffect } from 'react';
import { useActivityTracking } from '../utils/useActivityTracking';
import { createTrackedClickHandler, createTrackedFormHandler, createTrackedSearchHandler } from '../utils/useActivityTracking';

const ExampleDashboardComponent = () => {
  const activityTracking = useActivityTracking();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterValue, setFilterValue] = useState('');
  const [showModal, setShowModal] = useState(false);

  // Track component mount
  useEffect(() => {
    activityTracking.trackUserInteraction('component_mount', {
      componentName: 'ExampleDashboardComponent',
      mountTime: new Date().toISOString()
    }, 'dashboard');
  }, []);

  // Track dashboard card views
  useEffect(() => {
    activityTracking.trackDashboardCardView('statistics', 'stats-card');
    activityTracking.trackDashboardCardView('reports', 'reports-card');
    activityTracking.trackDashboardCardView('analytics', 'analytics-card');
  }, []);

  // Create tracked click handlers
  const handleRefreshClick = createTrackedClickHandler(
    activityTracking,
    'refresh-button',
    'Refresh Data',
    'dashboard',
    () => {
      // Your refresh logic here
      activityTracking.trackDataRefresh('dashboard-data', 'dashboard');
    }
  );

  const handleExportClick = createTrackedClickHandler(
    activityTracking,
    'export-button',
    'Export Data',
    'dashboard',
    () => {
      // Your export logic here
      activityTracking.trackDataExport('dashboard-data', 'dashboard');
    }
  );

  const handleCardClick = createTrackedClickHandler(
    activityTracking,
    'stats-card',
    'Statistics Card',
    'dashboard',
    () => {
      // Your card click logic here
      activityTracking.trackDashboardCardClick('statistics', 'stats-card', 'Statistics Overview');
    }
  );

  // Create tracked form handlers
  const handleSearchSubmit = createTrackedFormHandler(
    activityTracking,
    'search-form',
    'search-form',
    'dashboard',
    (e) => {
      e.preventDefault();
      // Your search logic here
      activityTracking.trackSearchPerformed(searchTerm, 'dashboard-search', 'dashboard');
    }
  );

  // Create tracked search handler
  const handleSearch = createTrackedSearchHandler(
    activityTracking,
    'dashboard-search',
    'dashboard',
    (term) => {
      setSearchTerm(term);
      // Your search logic here
    }
  );

  // Create tracked filter handler
  const handleFilter = createTrackedFilterHandler(
    activityTracking,
    'status-filter',
    'dashboard',
    (value) => {
      setFilterValue(value);
      // Your filter logic here
    }
  );

  // Track modal interactions
  const handleModalOpen = () => {
    setShowModal(true);
    activityTracking.trackModalOpen('settings-modal', 'settings-modal', 'dashboard');
  };

  const handleModalClose = () => {
    setShowModal(false);
    activityTracking.trackModalClose('settings-modal', 'settings-modal', 'dashboard');
  };

  // Track button clicks with inline handlers
  const handleButtonClick = async (buttonId, buttonText) => {
    await activityTracking.trackButtonClick(buttonId, buttonText, 'dashboard');
    // Your button logic here
  };

  // Track form field edits
  const handleFieldEdit = async (fieldName) => {
    await activityTracking.trackFormEdit('settings-form', 'settings-form', fieldName, 'dashboard');
  };

  // Track topic views
  const handleTopicView = async (topicId, topicName) => {
    await activityTracking.trackTopicView(topicId, topicName, 'dashboard');
  };

  // Track analytics view
  const handleAnalyticsView = async () => {
    await activityTracking.trackAnalyticsView('dashboard-analytics', 'dashboard');
  };

  // Track report generation
  const handleReportGenerate = async () => {
    await activityTracking.trackReportGenerate('dashboard-report', 'dashboard-report-001', 'dashboard');
  };

  // Track error handling
  const handleError = async (error) => {
    await activityTracking.trackErrorEncountered('component-error', error.message, 'dashboard');
  };

  return (
    <div className="dashboard-container">
      {/* Dashboard Cards with Activity Tracking */}
      <div className="dashboard-cards">
        <div 
          className="card statistics-card" 
          onClick={handleCardClick}
          onMouseEnter={() => activityTracking.trackDashboardCardView('statistics', 'stats-card')}
        >
          <h3>Statistics</h3>
          <p>View detailed statistics</p>
        </div>

        <div 
          className="card reports-card"
          onClick={() => handleButtonClick('reports-card', 'Reports Card')}
          onMouseEnter={() => activityTracking.trackDashboardCardView('reports', 'reports-card')}
        >
          <h3>Reports</h3>
          <p>Generate and view reports</p>
        </div>

        <div 
          className="card analytics-card"
          onClick={() => handleAnalyticsView()}
          onMouseEnter={() => activityTracking.trackDashboardCardView('analytics', 'analytics-card')}
        >
          <h3>Analytics</h3>
          <p>View analytics dashboard</p>
        </div>
      </div>

      {/* Action Buttons with Activity Tracking */}
      <div className="action-buttons">
        <button 
          onClick={handleRefreshClick}
          className="btn btn-primary"
        >
          Refresh Data
        </button>

        <button 
          onClick={handleExportClick}
          className="btn btn-secondary"
        >
          Export Data
        </button>

        <button 
          onClick={() => handleReportGenerate()}
          className="btn btn-success"
        >
          Generate Report
        </button>

        <button 
          onClick={handleModalOpen}
          className="btn btn-info"
        >
          Open Settings
        </button>
      </div>

      {/* Search and Filter with Activity Tracking */}
      <div className="search-filter-section">
        <form onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search..."
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            onFocus={() => activityTracking.trackUserInteraction('search_focus', { element: 'search-input' }, 'dashboard')}
          />
          <button type="submit">Search</button>
        </form>

        <select 
          value={filterValue}
          onChange={(e) => handleFilter(e.target.value)}
          onFocus={() => activityTracking.trackUserInteraction('filter_focus', { element: 'filter-select' }, 'dashboard')}
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* Topics with Activity Tracking */}
      <div className="topics-section">
        <h3>Topics</h3>
        <div className="topics-list">
          <div 
            className="topic-item"
            onClick={() => handleTopicView('topic-1', 'Healthcare Trends')}
            onMouseEnter={() => activityTracking.trackTopicView('topic-1', 'Healthcare Trends', 'dashboard')}
          >
            Healthcare Trends
          </div>
          <div 
            className="topic-item"
            onClick={() => handleTopicView('topic-2', 'Patient Care')}
            onMouseEnter={() => activityTracking.trackTopicView('topic-2', 'Patient Care', 'dashboard')}
          >
            Patient Care
          </div>
        </div>
      </div>

      {/* Settings Modal with Activity Tracking */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Settings</h3>
            <form>
              <input
                type="text"
                placeholder="Setting 1"
                onChange={() => handleFieldEdit('setting1')}
              />
              <input
                type="text"
                placeholder="Setting 2"
                onChange={() => handleFieldEdit('setting2')}
              />
              <button 
                type="submit"
                onClick={() => activityTracking.trackFormSubmit('settings-form', 'settings-form', 'dashboard')}
              >
                Save Settings
              </button>
            </form>
            <button 
              onClick={handleModalClose}
              className="close-button"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Error Handling with Activity Tracking */}
      <div className="error-handling">
        <button 
          onClick={() => handleError(new Error('Test error'))}
          className="btn btn-danger"
        >
          Test Error Tracking
        </button>
      </div>
    </div>
  );
};

export default ExampleDashboardComponent;
