import React, { useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  ClipboardList,
  FileCheck2,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { DemoRole } from '../../types';
import { DEMO_PERSONAS, useApp } from '../../context/AppContext';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';

const ROLE_OPTIONS: {
  role: DemoRole;
  summary: string;
  accessPoints: string[];
}[] = [
  {
    role: 'Administrator',
    summary: 'Full executive access across admissions, family records, communications, staff, reports, and academy settings.',
    accessPoints: [
      'All 7 platform modules & leadership analytics',
      'Approve admissions decisions & configure buildings',
      'Publish school-wide family communications',
    ],
  },
  {
    role: 'Admissions Staff',
    summary: 'Focused workspace for application intake, document checklist verification, family profiles, and reports.',
    accessPoints: [
      'Create, review & update student applications',
      'Manage document checklists & staff coordination tasks',
      'Export admissions & pending document reports',
    ],
  },
  {
    role: 'Communication Staff',
    summary: 'Dedicated to family announcements, parent outreach logs, and guardian directory visibility.',
    accessPoints: [
      'Draft, preview & publish building announcements',
      'Log simulated email, SMS & portal communications',
      'View family contact preferences & coordination tasks',
    ],
  },
];

const MODULE_HIGHLIGHTS = [
  {
    icon: BarChart3,
    title: 'Leadership Overview',
    desc: 'Live funnel conversion, monthly trends, and multi-building enrollment visibility.',
  },
  {
    icon: FileCheck2,
    title: 'Admissions & Documents',
    desc: 'End-to-end application review, status transitions, and 5-point document checklists.',
  },
  {
    icon: Users,
    title: 'Students & Families',
    desc: 'Unified student and guardian directory with linked records and communication logs.',
  },
  {
    icon: MessageSquare,
    title: 'Family Communications',
    desc: 'Draft, preview, and publish campus announcements with simulated outreach tracking.',
  },
  {
    icon: ClipboardList,
    title: 'Staff & Coordination',
    desc: 'Cross-building staff directory, role-based access preview, and admissions task tracking.',
  },
  {
    icon: Building2,
    title: '3-Building Operations',
    desc: 'Instant filtering across BCA Building A (K–2), Building B (3–4), and Building C (5–6).',
  },
];

export const DemoWelcomeScreen: React.FC = () => {
  const { role, enterDemo } = useApp();
  const [selectedRole, setSelectedRole] = useState<DemoRole>(role);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col">
      {/* Top Safe Demo Banner */}
      <div className="border-b border-teal-200/80 bg-teal-50/90 px-4 py-2 text-center">
        <p className="inline-flex items-center gap-2 text-xs font-medium text-teal-900">
          <ShieldCheck className="h-3.5 w-3.5 text-teal-700" />
          DEMO ENVIRONMENT — Fictional data only. No real student or family information.
        </p>
      </div>

      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandLogo />
          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span className="hidden sm:inline">Academic Year 2027–2028 Intake</span>
            <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700">
              Built by Optivra
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Product Overview */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="inline-flex items-center rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 shadow-card">
                Client Product Demonstration
              </span>
              <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                BCA Connect
              </h1>
              <p className="mt-1.5 text-base font-medium text-teal-700">
                School Operations &amp; Family Engagement Platform
              </p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Designed for <strong className="font-semibold text-slate-800">Benevolence Christian Academy</strong>,
                BCA Connect unifies student admissions, document verification, guardian records, family
                communications, and three-building operational reporting in one calm, transparent workspace.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {MODULE_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border border-slate-200/90 bg-white p-3.5 shadow-card"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-navy-900">
                        <Icon className="h-4 w-4" />
                      </div>
                      <h3 className="font-display text-xs font-semibold text-slate-900">
                        {item.title}
                      </h3>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Role Selection & Enter Demo */}
          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-panel">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Select a Demo Role to Begin
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    No password required. Switch roles anytime inside the platform.
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {ROLE_OPTIONS.map((option) => {
                  const persona = DEMO_PERSONAS[option.role];
                  const active = selectedRole === option.role;
                  return (
                    <button
                      key={option.role}
                      type="button"
                      onClick={() => setSelectedRole(option.role)}
                      className={`w-full rounded-xl border p-4 text-left transition-all ${
                        active
                          ? 'border-navy-900 bg-slate-50/90 ring-1 ring-navy-900'
                          : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${
                              active
                                ? 'bg-navy-900 text-white'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {persona.initials}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-semibold text-slate-900">
                                {option.role}
                              </span>
                              <span className="text-xs text-slate-400">•</span>
                              <span className="text-xs font-medium text-slate-600">
                                {persona.name}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs text-slate-500">{option.summary}</p>
                          </div>
                        </div>
                        <div
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                            active
                              ? 'border-teal-700 bg-teal-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {active && <Check className="h-3 w-3" />}
                        </div>
                      </div>

                      <ul className="mt-3 grid gap-1 border-t border-slate-100 pt-2.5 sm:grid-cols-1">
                        {option.accessPoints.map((point) => (
                          <li
                            key={point}
                            className="flex items-center gap-2 text-[11px] text-slate-600"
                          >
                            <span className="h-1 w-1 rounded-full bg-teal-600" />
                            {point}
                          </li>
                        ))}
                      </ul>
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-[11px] text-slate-500">
                  Changes persist locally in your browser. Use <strong>Reset Demo Data</strong> anytime.
                </p>
                <Button
                  variant="primary"
                  size="lg"
                  className="w-full sm:w-auto shrink-0"
                  onClick={() => enterDemo(selectedRole)}
                >
                  Explore BCA Connect
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500">
        BCA Connect Prototype • Commissioned by Optivra for Benevolence Christian Academy • All records are fictional
      </footer>
    </div>
  );
};
