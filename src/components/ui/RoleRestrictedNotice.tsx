import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Button } from './Button';

interface RoleRestrictedNoticeProps {
  moduleName: string;
  allowedRoles: string;
}

export const RoleRestrictedNotice: React.FC<RoleRestrictedNoticeProps> = ({
  moduleName,
  allowedRoles,
}) => {
  const { role, setRole } = useApp();

  return (
    <div className="mx-auto max-w-lg py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-card">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <h2 className="mt-4 font-display text-lg font-semibold text-slate-900">
          {moduleName} Restricted in Current Demo Role
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          You are currently previewing BCA Connect as{' '}
          <span className="font-semibold text-slate-900">{role}</span>. Access to{' '}
          {moduleName} is scoped to <span className="font-medium">{allowedRoles}</span>.
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Demo permission preview — switch roles anytime without leaving your session.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Button variant="primary" size="sm" onClick={() => setRole('Administrator')}>
            Switch to Administrator
          </Button>
        </div>
      </div>
    </div>
  );
};
