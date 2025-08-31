import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon,
  Shield,
  Database,
  Bell,
  User,
  Key,
  Globe,
  Save,
  RefreshCw,
  CheckCircle
} from 'lucide-react';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    general: {
      appName: 'Terraform Wrapper',
      theme: 'light',
      language: 'en',
      timezone: 'UTC'
    },
    security: {
      requireMFA: true,
      sessionTimeout: 3600,
      maxLoginAttempts: 5,
      passwordPolicy: 'strong'
    },
    notifications: {
      emailNotifications: true,
      slackNotifications: false,
      webhookNotifications: true,
      approvalNotifications: true
    },
    terraform: {
      defaultWorkingDir: '/opt/terraform',
      autoBackup: true,
      backupRetention: 30,
      maxConcurrentOperations: 3
    }
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState(null);

  const tabs = [
    { id: 'general', name: 'General', icon: SettingsIcon },
    { id: 'security', name: 'Security', icon: Shield },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'terraform', name: 'Terraform', icon: Database }
  ];

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const saveSettings = async () => {
    setIsSaving(true);
    setSaveStatus(null);
    
    // Simulate API call
    setTimeout(() => {
      setIsSaving(false);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus(null), 3000);
    }, 1000);
  };

  const resetSettings = () => {
    // Reset to default values
    setSettings({
      general: {
        appName: 'Terraform Wrapper',
        theme: 'light',
        language: 'en',
        timezone: 'UTC'
      },
      security: {
        requireMFA: true,
        sessionTimeout: 3600,
        maxLoginAttempts: 5,
        passwordPolicy: 'strong'
      },
      notifications: {
        emailNotifications: true,
        slackNotifications: false,
        webhookNotifications: true,
        approvalNotifications: true
      },
      terraform: {
        defaultWorkingDir: '/opt/terraform',
        autoBackup: true,
        backupRetention: 30,
        maxConcurrentOperations: 3
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
          <p className="mt-2 text-gray-600">
            Configure application settings and preferences
          </p>
        </div>
        <div className="flex space-x-3">
          <button 
            onClick={resetSettings}
            className="btn btn-outline"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Reset to Defaults
          </button>
          <button 
            onClick={saveSettings}
            disabled={isSaving}
            className="btn btn-primary"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 h-4 border-b-2 border-white mr-2"></div>
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </>
            )}
          </button>
        </div>
      </div>

      {/* Save status */}
      {saveStatus && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-success-50 border border-success-200 rounded-md"
        >
          <div className="flex items-center">
            <CheckCircle className="w-5 h-5 text-success-600 mr-2" />
            <span className="text-success-800">Settings saved successfully!</span>
          </div>
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar navigation */}
        <div className="lg:col-span-1">
          <div className="card">
            <div className="card-content">
              <nav className="space-y-1">
                {tabs.map((tab) => {
                  const Icon = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                        activeTab === tab.id
                          ? 'bg-primary-50 text-primary-700 border-r-2 border-primary-600'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                      }`}
                    >
                      <Icon
                        className={`mr-3 h-5 w-5 flex-shrink-0 ${
                          activeTab === tab.id
                            ? 'text-primary-600'
                            : 'text-gray-400 group-hover:text-gray-500'
                        }`}
                      />
                      {tab.name}
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Settings content */}
        <div className="lg:col-span-3">
          <div className="card">
            <div className="card-content">
              {/* General Settings */}
              {activeTab === 'general' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">General Settings</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Application Name
                        </label>
                        <input
                          type="text"
                          value={settings.general.appName}
                          onChange={(e) => handleSettingChange('general', 'appName', e.target.value)}
                          className="input w-full"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Theme
                        </label>
                        <select
                          value={settings.general.theme}
                          onChange={(e) => handleSettingChange('general', 'theme', e.target.value)}
                          className="select w-full"
                        >
                          <option value="light">Light</option>
                          <option value="dark">Dark</option>
                          <option value="auto">Auto</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Language
                        </label>
                        <select
                          value={settings.general.language}
                          onChange={(e) => handleSettingChange('general', 'language', e.target.value)}
                          className="select w-full"
                        >
                          <option value="en">English</option>
                          <option value="es">Spanish</option>
                          <option value="fr">French</option>
                          <option value="de">German</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Timezone
                        </label>
                        <select
                          value={settings.general.timezone}
                          onChange={(e) => handleSettingChange('general', 'timezone', e.target.value)}
                          className="select w-full"
                        >
                          <option value="UTC">UTC</option>
                          <option value="America/New_York">Eastern Time</option>
                          <option value="America/Chicago">Central Time</option>
                          <option value="America/Denver">Mountain Time</option>
                          <option value="America/Los_Angeles">Pacific Time</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Security Settings */}
              {activeTab === 'security' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Security Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Require Multi-Factor Authentication
                          </label>
                          <p className="text-sm text-gray-500">
                            Enforce MFA for all user accounts
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.security.requireMFA}
                          onChange={(e) => handleSettingChange('security', 'requireMFA', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Session Timeout (seconds)
                        </label>
                        <input
                          type="number"
                          value={settings.security.sessionTimeout}
                          onChange={(e) => handleSettingChange('security', 'sessionTimeout', parseInt(e.target.value))}
                          className="input w-full"
                          min="300"
                          max="86400"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Maximum Login Attempts
                        </label>
                        <input
                          type="number"
                          value={settings.security.maxLoginAttempts}
                          onChange={(e) => handleSettingChange('security', 'maxLoginAttempts', parseInt(e.target.value))}
                          className="input w-full"
                          min="3"
                          max="10"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Password Policy
                        </label>
                        <select
                          value={settings.security.passwordPolicy}
                          onChange={(e) => handleSettingChange('security', 'passwordPolicy', e.target.value)}
                          className="select w-full"
                        >
                          <option value="basic">Basic (8+ characters)</option>
                          <option value="strong">Strong (12+ characters, special chars)</option>
                          <option value="very-strong">Very Strong (16+ characters, complexity)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Notification Settings */}
              {activeTab === 'notifications' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Notification Settings</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Email Notifications
                          </label>
                          <p className="text-sm text-gray-500">
                            Send notifications via email
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.emailNotifications}
                          onChange={(e) => handleSettingChange('notifications', 'emailNotifications', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Slack Notifications
                          </label>
                          <p className="text-sm text-gray-500">
                            Send notifications to Slack channels
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.slackNotifications}
                          onChange={(e) => handleSettingChange('notifications', 'slackNotifications', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Webhook Notifications
                          </label>
                          <p className="text-sm text-gray-500">
                            Send notifications to webhook endpoints
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.webhookNotifications}
                          onChange={(e) => handleSettingChange('notifications', 'webhookNotifications', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Approval Notifications
                          </label>
                          <p className="text-sm text-gray-500">
                            Notify approvers of pending requests
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.notifications.approvalNotifications}
                          onChange={(e) => handleSettingChange('notifications', 'approvalNotifications', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Terraform Settings */}
              {activeTab === 'terraform' && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-6"
                >
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Terraform Configuration</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Default Working Directory
                        </label>
                        <input
                          type="text"
                          value={settings.terraform.defaultWorkingDir}
                          onChange={(e) => handleSettingChange('terraform', 'defaultWorkingDir', e.target.value)}
                          className="input w-full"
                          placeholder="/opt/terraform"
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <label className="text-sm font-medium text-gray-700">
                            Auto Backup
                          </label>
                          <p className="text-sm text-gray-500">
                            Automatically backup Terraform state files
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={settings.terraform.autoBackup}
                          onChange={(e) => handleSettingChange('terraform', 'autoBackup', e.target.checked)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Backup Retention (days)
                        </label>
                        <input
                          type="number"
                          value={settings.terraform.backupRetention}
                          onChange={(e) => handleSettingChange('terraform', 'backupRetention', parseInt(e.target.value))}
                          className="input w-full"
                          min="1"
                          max="365"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Max Concurrent Operations
                        </label>
                        <input
                          type="number"
                          value={settings.terraform.maxConcurrentOperations}
                          onChange={(e) => handleSettingChange('terraform', 'maxConcurrentOperations', parseInt(e.target.value))}
                          className="input w-full"
                          min="1"
                          max="10"
                        />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
