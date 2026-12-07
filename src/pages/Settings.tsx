
import { Settings as SettingsIcon, User, Bell, Shield, ArrowLeft, Save } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Settings() {
  const navigate = useNavigate()

  const [businessName, setBusinessName] = useState(
    localStorage.getItem('businessName') || 'Business Owner'
  )

  const [email, setEmail] = useState(
    localStorage.getItem('businessEmail') || ''
  )

  const [salesNotifications, setSalesNotifications] = useState(
  localStorage.getItem('salesNotifications') !== 'false'
)

const [lowStockAlerts, setLowStockAlerts] = useState(
  localStorage.getItem('lowStockAlerts') !== 'false'
)

const [aiNotifications, setAiNotifications] = useState(
  localStorage.getItem('aiNotifications') !== 'false'
)

const [newPassword, setNewPassword] = useState('')
const [confirmPassword, setConfirmPassword] = useState('')

  return (
    <div className="min-h-screen bg-[#0B1120] p-6 text-white">
      <div className="mx-auto max-w-4xl">

        <button
          onClick={() => navigate('/')}
          className="mb-6 flex items-center gap-2 text-slate-400 hover:text-white"
        >
          <ArrowLeft size={18} />
          Back to Dashboard
        </button>

        <div className="mb-8 flex items-center gap-3">
          <SettingsIcon size={30} className="text-violet-400" />
          <div>
            <h1 className="text-2xl font-bold">Settings</h1>
            <p className="text-sm font-semibold">{businessName}</p>
          </div>
        </div>

        <div className="space-y-4">

          
<div className="rounded-2xl border border-white/10 bg-[#151D2E] p-5">
  <User className="mb-3 text-violet-400" />
  <h2 className="mb-4 font-semibold">Profile Settings</h2>

  <label className="mb-2 block text-sm text-slate-400">
    Business Name
  </label>
  <input
    value={businessName}
    onChange={(e) => setBusinessName(e.target.value)}
    className="mb-4 w-full rounded-xl border border-white/10 bg-[#0B1120] p-3 text-white outline-none focus:border-violet-500"
    placeholder="Enter business name"
  />

  <label className="mb-2 block text-sm text-slate-400">
    Email
  </label>
  <input
    type="email"
    value={email}
    onChange={(e) => setEmail(e.target.value)}
    className="mb-4 w-full rounded-xl border border-white/10 bg-[#0B1120] p-3 text-white outline-none focus:border-violet-500"
    placeholder="Enter email"
  />

  <button
    onClick={() => {
      localStorage.setItem('businessName', businessName)
      localStorage.setItem('businessEmail', email)
      alert('Profile saved successfully!')
    }}
    className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
  >
    <Save size={17} />
    Save Profile
  </button>
</div>


         
<div className="rounded-2xl border border-white/10 bg-[#151D2E] p-5">
  <Bell className="mb-3 text-violet-400" />
  <h2 className="font-semibold">Notifications</h2>
  <p className="mt-1 text-sm text-slate-400">
    Manage your notification preferences.
  </p>

  {[
    {
      label: 'Sales Notifications',
      description: 'Get notified about new sales.',
      checked: salesNotifications,
      change: setSalesNotifications,
      key: 'salesNotifications',
    },
    {
      label: 'Low Stock Alerts',
      description: 'Get alerts when products are running low.',
      checked: lowStockAlerts,
      change: setLowStockAlerts,
      key: 'lowStockAlerts',
    },
    {
      label: 'AI Insights',
      description: 'Receive AI business insights.',
      checked: aiNotifications,
      change: setAiNotifications,
      key: 'aiNotifications',
    },
  ].map((item) => (
    <div
      key={item.key}
      className="mt-5 flex items-center justify-between border-t border-white/10 pt-4"
    >
      <div>
        <p className="text-sm font-medium text-white">{item.label}</p>
        <p className="text-xs text-slate-400">{item.description}</p>
      </div>

      <input
        type="checkbox"
        checked={item.checked}
        onChange={(e) => {
          item.change(e.target.checked)
          localStorage.setItem(item.key, String(e.target.checked))
        }}
        className="h-5 w-5 accent-violet-500"
      />
    </div>
  ))}
</div>


          
<div className="rounded-2xl border border-white/10 bg-[#151D2E] p-5">
  <Shield className="mb-3 text-violet-400" />
  <h2 className="font-semibold">Security</h2>
  <p className="mt-1 text-sm text-slate-400">
    Manage your workspace security.
  </p>

  <div className="mt-5">
    <label className="mb-2 block text-sm text-slate-400">
      New Password
    </label>
    <input
      type="password"
      value={newPassword}
      onChange={(e) => setNewPassword(e.target.value)}
      placeholder="Enter new password"
      className="w-full rounded-xl border border-white/10 bg-[#0B1120] p-3 text-white outline-none focus:border-violet-500"
    />

    <label className="mb-2 mt-4 block text-sm text-slate-400">
      Confirm Password
    </label>
    <input
      type="password"
      value={confirmPassword}
      onChange={(e) => setConfirmPassword(e.target.value)}
      placeholder="Confirm new password"
      className="w-full rounded-xl border border-white/10 bg-[#0B1120] p-3 text-white outline-none focus:border-violet-500"
    />

    <button
      onClick={() => {
        if (newPassword.length < 8) {
          alert('Password must be at least 8 characters.')
          return
        }

        if (newPassword !== confirmPassword) {
          alert('Passwords do not match.')
          return
        }

        alert('Password validation successful. Backend authentication is required to change it.')
        setNewPassword('')
        setConfirmPassword('')
      }}
      className="mt-5 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold hover:bg-violet-500"
    >
      Validate Password
    </button>
  </div>
</div>


        </div>
      </div>
    </div>
  )
}
