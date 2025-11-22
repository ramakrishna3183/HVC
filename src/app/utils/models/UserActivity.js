import mongoose from 'mongoose';

const userActivitySchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  username: {
    type: String,
    required: true,
    index: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'login',
      'logout',
      'page_navigation',
      'schedule_start',
      'schedule_complete',
      'schedule_pause',
      'schedule_continue',
      'workflow_step_complete',
      'workflow_step_edit',
      'workflow_step_start',
      'workflow_step_pause',
      'workflow_step_resume',
      'dashboard_access',
      'dashboard_click',
      'dashboard_card_view',
      'dashboard_card_click',
      'thumbnail_access',
      'thumbnail_view',
      'thumbnail_edit',
      'thumbnail_create',
      'thumbnail_delete',
      'thumbnail_upload',
      'thumbnail_download',
      'thumbnail_approve',
      'thumbnail_reject',
      'schedule_access',
      'schedule_view',
      'schedule_edit',
      'schedule_create',
      'schedule_delete',
      'topic_view',
      'topic_click',
      'topic_search',
      'topic_filter',
      'question_view',
      'question_answer',
      'question_edit',
      'question_submit',
      'question_skip',
      'button_click',
      'form_submit',
      'form_edit',
      'form_cancel',
      'modal_open',
      'modal_close',
      'search_performed',
      'filter_applied',
      'sort_applied',
      'export_data',
      'import_data',
      'profile_update',
      'password_change',
      'settings_change',
      'notification_view',
      'notification_click',
      'help_access',
      'documentation_view',
      'error_encountered',
      'api_call',
      'file_upload',
      'file_download',
      'data_refresh',
      'data_export',
      'data_import',
      'report_generate',
      'report_view',
      'report_download',
      'analytics_view',
      'user_interaction',
      'system_action'
    ],
    index: true
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  },
  sessionId: {
    type: String,
    default: null,
    index: true
  },
  ipAddress: {
    type: String,
    default: null
  },
  userAgent: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Compound index for efficient querying
userActivitySchema.index({ userId: 1, timestamp: -1 });
userActivitySchema.index({ action: 1, timestamp: -1 });
userActivitySchema.index({ username: 1, timestamp: -1 });

// Virtual for formatted timestamp
userActivitySchema.virtual('formattedTimestamp').get(function() {
  return this.timestamp.toLocaleString();
});

// Method to get activity summary
userActivitySchema.statics.getActivitySummary = async function(userId, days = 7) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  return await this.aggregate([
    {
      $match: {
        userId: userId,
        timestamp: { $gte: startDate }
      }
    },
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 },
        lastActivity: { $max: '$timestamp' }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);
};

// Method to get recent activities
userActivitySchema.statics.getRecentActivities = async function(userId, limit = 10) {
  return await this.find({ userId })
    .sort({ timestamp: -1 })
    .limit(limit)
    .select('action details timestamp')
    .lean();
};

const UserActivity = mongoose.models.UserActivity || mongoose.model('UserActivity', userActivitySchema);

export default UserActivity;
