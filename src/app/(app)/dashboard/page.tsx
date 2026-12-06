'use client';

import { formatRoleLabel } from '@/config/navigation';
import { useAuth } from '@/providers/auth-provider';

export default function DashboardPage() {
  const { user, role, memberships } = useAuth();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-[#263746]">
          Command Center
        </h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Signed in as {user?.full_name} ({formatRoleLabel(role)}).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-lg border border-[#DCE1E5] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Account Status
          </p>
          <p className="mt-2 text-lg font-semibold text-[#398263]">
            Authenticated
          </p>
          <p className="mt-1 text-xs text-[#64748B]">{user?.email}</p>
        </div>

        <div className="rounded-lg border border-[#DCE1E5] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Effective Role
          </p>
          <p className="mt-2 text-lg font-semibold text-[#263746]">
            {formatRoleLabel(role)}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Navigation is scoped to your permissions.
          </p>
        </div>

        <div className="rounded-lg border border-[#DCE1E5] bg-[#FFFFFF] p-5">
          <p className="text-xs font-medium uppercase tracking-wider text-[#64748B]">
            Organization Memberships
          </p>
          <p className="mt-2 text-lg font-semibold text-[#263746]">
            {memberships.length}
          </p>
          <p className="mt-1 text-xs text-[#64748B]">
            Operational modules will appear here as Phase 3+ rolls out.
          </p>
        </div>
      </div>
    </div>
  );
}
