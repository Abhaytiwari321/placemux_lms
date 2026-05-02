import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Settings, Shield, Bell, Zap, Save, RefreshCw, 
  Globe, Lock, Mail, Server, Database, Key
} from 'lucide-react';
import './AdminSettings.css';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('general');
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState({
    platformName: 'Placemux LMS',
    supportEmail: 'support@placemux.com',
    maintenanceMode: false,
    allowRegistration: true,
    mfaRequired: false,
    emailNotifications: true,
    autoBackup: true,
    backupInterval: 'daily'
  });

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      alert('Settings saved successfully!');
    }, 1500);
  };

  const tabs = [
    { id: 'general', label: 'General', icon: <Globe size={18} /> },
    { id: 'security', label: 'Security', icon: <Shield size={18} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={18} /> },
    { id: 'advanced', label: 'Advanced', icon: <Zap size={18} /> },
  ];

  return (
    <motion.div 
      className="admin-settings-container"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <div className="page-header mb-6">
        <div>
          <h1 className="page-title">Platform Settings</h1>
          <p className="page-subtitle">Configure global platform behavior and security policies.</p>
        </div>
        <button 
          className="btn btn-primary" 
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? <RefreshCw size={18} className="animate-spin" /> : <Save size={18} />}
          <span>{isSaving ? 'Saving...' : 'Save Changes'}</span>
        </button>
      </div>

      <div className="settings-layout">
        <aside className="settings-sidebar">
          {tabs.map(tab => (
            <button
              key={tab.id}
              className={`settings-tab-btn ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        <main className="settings-content card">
          {activeTab === 'general' && (
            <div className="settings-section">
              <h3 className="section-title"><Globe size={20} className="mr-2" /> General Configuration</h3>
              <div className="settings-grid">
                <div className="input-group">
                  <label className="input-label">Platform Name</label>
                  <input 
                    type="text" 
                    className="input-field" 
                    value={settings.platformName}
                    onChange={e => setSettings({...settings, platformName: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Support Email</label>
                  <input 
                    type="email" 
                    className="input-field" 
                    value={settings.supportEmail}
                    onChange={e => setSettings({...settings, supportEmail: e.target.value})}
                  />
                </div>
                <div className="input-group">
                  <label className="input-label">Default Language</label>
                  <select className="input-field">
                    <option>English (US)</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <div className="setting-toggle-item mt-4">
                  <div>
                    <div className="toggle-label">Maintenance Mode</div>
                    <div className="toggle-desc">Disable public access during updates</div>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.maintenanceMode}
                      onChange={e => setSettings({...settings, maintenanceMode: e.target.checked})}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="settings-section">
              <h3 className="section-title"><Lock size={20} className="mr-2" /> Security Policies</h3>
              <div className="settings-grid">
                <div className="setting-toggle-item">
                  <div>
                    <div className="toggle-label">Self-Registration</div>
                    <div className="toggle-desc">Allow students to create their own accounts</div>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.allowRegistration}
                      onChange={e => setSettings({...settings, allowRegistration: e.target.checked})}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="setting-toggle-item mt-4">
                  <div>
                    <div className="toggle-label">Require MFA</div>
                    <div className="toggle-desc">Force Two-Factor Authentication for all admins</div>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.mfaRequired}
                      onChange={e => setSettings({...settings, mfaRequired: e.target.checked})}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="input-group mt-4">
                  <label className="input-label">Password Policy</label>
                  <select className="input-field">
                    <option>Strong (8+ chars, Special, Numbers)</option>
                    <option>Medium (6+ chars, Numbers)</option>
                    <option>Simple (No restrictions)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="settings-section">
              <h3 className="section-title"><Mail size={20} className="mr-2" /> Notification Channels</h3>
              <div className="settings-grid">
                <div className="setting-toggle-item">
                  <div>
                    <div className="toggle-label">Email Notifications</div>
                    <div className="toggle-desc">Send automated emails for assignment updates</div>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.emailNotifications}
                      onChange={e => setSettings({...settings, emailNotifications: e.target.checked})}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="input-group mt-4">
                  <label className="input-label">SMTP Server Host</label>
                  <div style={{ position: 'relative' }}>
                    <Server size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="text" className="input-field" style={{ paddingLeft: '38px' }} placeholder="smtp.mailtrap.io" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="settings-section">
              <h3 className="section-title"><Database size={20} className="mr-2" /> Advanced & Infrastructure</h3>
              <div className="settings-grid">
                <div className="setting-toggle-item">
                  <div>
                    <div className="toggle-label">Automatic Backups</div>
                    <div className="toggle-desc">Backup database every 24 hours</div>
                  </div>
                  <label className="toggle-switch">
                    <input 
                      type="checkbox" 
                      checked={settings.autoBackup}
                      onChange={e => setSettings({...settings, autoBackup: e.target.checked})}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                </div>
                <div className="input-group mt-4">
                  <label className="input-label">API Access Key</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input type="password" readonly value="pk_live_51M4..." className="input-field" style={{ paddingLeft: '38px' }} />
                  </div>
                </div>

                <div className="mt-8">
                  <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-main)', marginBottom: '1rem' }}>Recent System Activity</h4>
                  <div className="activity-log">
                    {[
                      { action: 'Database Backup', time: '2 hours ago', status: 'success' },
                      { action: 'SMTP Test Mail', time: '5 hours ago', status: 'success' },
                      { action: 'Failed Login Attempt', time: '1 day ago', status: 'warning' },
                    ].map((log, i) => (
                      <div key={i} className="log-item">
                        <div className={`log-status-dot ${log.status}`}></div>
                        <div className="log-info">
                          <div className="log-action">{log.action}</div>
                          <div className="log-time">{log.time}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </motion.div>
  );
};

export default AdminSettings;
