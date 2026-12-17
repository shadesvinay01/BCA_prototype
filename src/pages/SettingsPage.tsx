import React, { useEffect, useState } from 'react';
import { Building2, Calendar, Check, RotateCcw, Save, Shield } from 'lucide-react';
import { AcademySettings, BuildingFilter, DateRangeFilter, DemoRole } from '../types';
import { useApp } from '../context/AppContext';
import { Button } from '../components/ui/Button';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { RoleRestrictedNotice } from '../components/ui/RoleRestrictedNotice';

export const SettingsPage: React.FC = () => {
  const { data, role, setRole, permissions, updateSettings, resetAllDemoData } = useApp();
  const [form, setForm] = useState<AcademySettings>(data.settings);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  useEffect(() => {
    setForm(data.settings);
  }, [data.settings]);

  if (!permissions.canManageSettings) {
    return (
      <RoleRestrictedNotice
        moduleName="Academy Settings & Configuration"
        allowedRoles="Administrator"
      />
    );
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(form);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Academy &amp; Platform Configuration
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Changes save locally in your browser for this demonstration session.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={() => setConfirmResetOpen(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </Button>
          <Button type="submit" variant="primary">
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </Button>
        </div>
      </div>

      {/* Academy Profile */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4">
        <h3 className="font-display text-sm font-semibold text-slate-900">Academy Profile</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-slate-700">Academy Name</label>
            <input
              type="text"
              value={form.academyName}
              onChange={(e) => setForm({ ...form, academyName: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Academy Motto</label>
            <input
              type="text"
              value={form.motto}
              onChange={(e) => setForm({ ...form, motto: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Admissions Email (Demo)</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700">Campus Phone (Demo)</label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700">Primary Campus Address</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Academic Year & Building Management */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-teal-600" />
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Academic Year Settings
            </h3>
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-slate-700">Active Intake Year</label>
              <input
                type="text"
                value={form.academicYear}
                onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Enrollment Window Status
              </label>
              <select
                value={form.enrollmentWindowStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    enrollmentWindowStatus: e.target.value as AcademySettings['enrollmentWindowStatus'],
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs focus:border-teal-600 focus:outline-none"
              >
                <option value="Open for 2027–2028 Intake">Open for 2027–2028 Intake</option>
                <option value="Priority Review">Priority Review</option>
                <option value="Waitlist Only">Waitlist Only</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">Term Start</label>
                <input
                  type="date"
                  value={form.termStartDate}
                  onChange={(e) => setForm({ ...form, termStartDate: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">Term End</label>
                <input
                  type="date"
                  value={form.termEndDate}
                  onChange={(e) => setForm({ ...form, termEndDate: e.target.value })}
                  className="mt-1 h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs focus:border-teal-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-teal-600" />
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Building Management
            </h3>
          </div>
          <div className="space-y-3">
            {form.buildings.map((b, idx) => (
              <div
                key={b.id}
                className="grid gap-3 rounded-lg border border-slate-100 bg-slate-50/60 p-3 sm:grid-cols-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{b.id}</div>
                  <div className="text-[11px] text-slate-500">{b.gradesCovered}</div>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-500">Building Lead</label>
                  <input
                    type="text"
                    value={b.leadName}
                    onChange={(e) => {
                      const next = [...form.buildings];
                      next[idx] = { ...next[idx], leadName: e.target.value };
                      setForm({ ...form, buildings: next });
                    }}
                    className="mt-0.5 h-8 w-full rounded border border-slate-200 bg-white px-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500">Seat Capacity</label>
                  <input
                    type="number"
                    min={20}
                    max={500}
                    value={b.capacity}
                    onChange={(e) => {
                      const next = [...form.buildings];
                      next[idx] = { ...next[idx], capacity: Number(e.target.value) || 50 };
                      setForm({ ...form, buildings: next });
                    }}
                    className="mt-0.5 h-8 w-full rounded border border-slate-200 bg-white px-2.5 text-xs tabular-nums"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Grade Configuration & Preferences */}
      <div className="grid gap-5 lg:grid-cols-12">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-3 lg:col-span-7">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Grade Seat Configuration
          </h3>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {form.grades.map((g, idx) => (
              <div
                key={g.grade}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-900">{g.grade}</div>
                  <div className="text-[11px] text-slate-500">{g.building}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-slate-500">Cap:</span>
                  <input
                    type="number"
                    min={10}
                    max={200}
                    value={g.seatCapacity}
                    onChange={(e) => {
                      const next = [...form.grades];
                      next[idx] = { ...next[idx], seatCapacity: Number(e.target.value) || 40 };
                      setForm({ ...form, grades: next });
                    }}
                    className="h-7 w-16 rounded border border-slate-200 bg-white px-2 text-xs tabular-nums"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-card space-y-4 lg:col-span-5">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            User Preferences &amp; Demo Role
          </h3>
          <div className="space-y-3 text-xs">
            <label className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 p-2.5">
              <span className="font-medium text-slate-700">Compact table row density</span>
              <input
                type="checkbox"
                checked={form.preferences.compactTables}
                onChange={(e) =>
                  setForm({
                    ...form,
                    preferences: { ...form.preferences, compactTables: e.target.checked },
                  })
                }
                className="h-4 w-4 accent-teal-700"
              />
            </label>

            <div>
              <label className="block font-medium text-slate-700">Default Dashboard Range</label>
              <select
                value={form.preferences.defaultDateRange}
                onChange={(e) =>
                  setForm({
                    ...form,
                    preferences: {
                      ...form.preferences,
                      defaultDateRange: e.target.value as DateRangeFilter,
                    },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
              >
                <option value="year">This academic year</option>
                <option value="90d">Last 90 days</option>
                <option value="30d">Last 30 days</option>
                <option value="7d">Last 7 days</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700">Default Building Filter</label>
              <select
                value={form.preferences.defaultBuilding}
                onChange={(e) =>
                  setForm({
                    ...form,
                    preferences: {
                      ...form.preferences,
                      defaultBuilding: e.target.value as BuildingFilter,
                    },
                  })
                }
                className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs"
              >
                <option value="All">All Buildings</option>
                <option value="BCA Building A">BCA Building A</option>
                <option value="BCA Building B">BCA Building B</option>
                <option value="BCA Building C">BCA Building C</option>
              </select>
            </div>

            <div className="border-t border-slate-100 pt-3">
              <div className="flex items-center gap-1.5 font-medium text-slate-700 mb-2">
                <Shield className="h-3.5 w-3.5 text-teal-600" />
                Active Demo Account Role
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['Administrator', 'Admissions Staff', 'Communication Staff'] as DemoRole[]).map(
                  (r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRole(r)}
                      className={`flex items-center justify-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium ${
                        role === r
                          ? 'border-navy-900 bg-navy-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {role === r && <Check className="h-3 w-3" />}
                      <span className="truncate">{r.replace(' Staff', '')}</span>
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={resetAllDemoData}
        title="Restore Original Fictional Demo Data?"
        message="All edits made to academy settings, applications, communications, and tasks will be reset to the initial demonstration baseline."
        confirmLabel="Restore Demo Baseline"
        danger={false}
      />
    </form>
  );
};
