"use client";

import { useMemo, useState } from "react";
import {
  Building2,
  Download,
  Layers,
  Search,
  SearchX,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { getAdminOverview } from "@/lib/api";
import { useMockQuery } from "@/lib/hooks/useMockQuery";
import type { AdminMemberStatus } from "@/lib/types";
import {
  formatDate,
  formatNaira,
  formatPercent,
  formatRlusd,
  relativeTimeLabel,
  roundMoneyForDisplay,
} from "@/lib/format";
import { buildMembersCsv, membersCsvFilename } from "@/lib/report";
import { user } from "@/lib/mock";
import { PageHeader } from "@/components/app/PageHeader";
import { CollectionsChart } from "@/components/app/CollectionsChart";
import { StatCard } from "@/components/ui/StatCard";
import { Amount, SampleRateNote } from "@/components/ui/Amount";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { EmptyState, ErrorState } from "@/components/ui/States";
import { Skeleton, StatCardSkeleton, TableSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | AdminMemberStatus;

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "pending", label: "Pending" },
  { value: "late", label: "Late" },
];

const STATUS_META: Record<AdminMemberStatus, { label: string; variant: BadgeVariant }> = {
  active: { label: "Active", variant: "green" },
  pending: { label: "Pending", variant: "gold" },
  late: { label: "Late", variant: "red" },
};

export function AdminClient() {
  const { toast } = useToast();
  const { data, loading, error, reload } = useMockQuery((opts) => getAdminOverview(opts), "admin");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const members = useMemo(() => data?.members ?? [], [data]);

  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = { all: members.length, active: 0, pending: 0, late: 0 };
    for (const member of members) base[member.status] += 1;
    return base;
  }, [members]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return members.filter((member) => {
      if (status !== "all" && member.status !== status) return false;
      if (!needle) return true;
      return (
        member.name.toLowerCase().includes(needle) ||
        member.circleName.toLowerCase().includes(needle) ||
        member.role.toLowerCase().includes(needle)
      );
    });
  }, [members, query, status]);

  if (loading) return <AdminSkeleton />;

  if (error || !data) {
    return (
      <>
        <PageHeader eyebrow="Cooperative admin" title="Cooperative overview" />
        <ErrorState
          title="We couldn't load the cooperative overview"
          description="The demo data didn't come through. Try again, or use the preview menu to switch back to the normal state."
          onRetry={reload}
        />
      </>
    );
  }

  const monthly = data.monthlyCollections;
  const latest = monthly.length > 0 ? monthly[monthly.length - 1] : null;
  const previous = monthly.length > 1 ? monthly[monthly.length - 2] : null;
  const change =
    latest && previous && previous.amount > 0 ? (latest.amount - previous.amount) / previous.amount : null;
  const sixMonthTotal = monthly.reduce((sum, item) => sum + item.amount, 0);
  const monthlyAverage = monthly.length > 0 ? roundMoneyForDisplay(sixMonthTotal / monthly.length) : 0;

  const filtersActive = query.trim() !== "" || status !== "all";

  function clearFilters() {
    setQuery("");
    setStatus("all");
  }

  function handleExport() {
    if (filtered.length === 0) return;
    try {
      const csv = `\uFEFF${buildMembersCsv(filtered)}`;
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = membersCsvFilename();
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast(
        `Exported ${filtered.length} ${filtered.length === 1 ? "member" : "members"} to a mock CSV report.`,
      );
    } catch {
      toast("We couldn't export the report. Please try again.", "error");
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Cooperative admin"
        title={data.cooperativeName}
        description="A coordinator's view of circles, collections and members. Every figure below is sample data for the testnet demo."
        actions={
          <Badge variant="gold" size="md">
            <Building2 className="size-3.5" aria-hidden="true" />
            Sample cooperative data
          </Badge>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Members"
          icon={Users}
          hint={
            data.membersCount > 0
              ? `Registered across ${data.activeCircles} active ${data.activeCircles === 1 ? "circle" : "circles"}`
              : "No members registered yet."
          }
        >
          <p className="font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
            {data.membersCount}
          </p>
        </StatCard>

        <StatCard
          label="Active circles"
          icon={Layers}
          hint={data.activeCircles > 0 ? "Saving together right now." : "No circles are running yet."}
        >
          <p className="font-display text-3xl font-semibold leading-none text-forest-900 tabular-nums">
            {data.activeCircles}
          </p>
        </StatCard>

        <StatCard
          label="Collected this month"
          icon={TrendingUp}
          hint="Contributions received so far this month."
        >
          <Amount value={data.collectedThisMonth} size="md" />
        </StatCard>

        <StatCard
          label="Reserve buffers"
          icon={ShieldCheck}
          hint="Held aside for approved emergency advances."
        >
          <Amount value={data.reserveBuffers} size="md" />
        </StatCard>
      </div>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <section
          aria-labelledby="collections-heading"
          className="min-w-0 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="collections-heading" className="text-xl text-forest-900">
                Monthly collections
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                Total contributions collected by the cooperative over the last six months.
              </p>
            </div>
            <Badge variant="neutral" size="sm">
              RLUSD
            </Badge>
          </div>
          <div className="mt-5">
            <CollectionsChart data={monthly} />
          </div>
          <SampleRateNote className="mt-4 border-t border-forest-900/8 pt-4" />
        </section>

        <section
          aria-labelledby="snapshot-heading"
          className="min-w-0 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
        >
          <h2 id="snapshot-heading" className="text-xl text-forest-900">
            Collections snapshot
          </h2>

          {latest ? (
            <>
              <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.13em] text-ink-muted">
                Latest month · {latest.month}
              </p>
              <Amount value={latest.amount} size="lg" className="mt-1.5" />

              {change !== null && (
                <p className="mt-3">
                  <Badge variant={change >= 0 ? "green" : "red"} size="sm">
                    {change >= 0 ? (
                      <TrendingUp className="size-3.5" aria-hidden="true" />
                    ) : (
                      <TrendingDown className="size-3.5" aria-hidden="true" />
                    )}
                    {change >= 0 ? "+" : "−"}
                    {formatPercent(Math.abs(change), 1)} vs previous month
                  </Badge>
                </p>
              )}

              <dl className="mt-5 space-y-3 border-t border-forest-900/8 pt-4 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-muted">Six-month total</dt>
                  <dd className="font-medium text-forest-900">{formatRlusd(sixMonthTotal)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-muted">Average per month</dt>
                  <dd className="font-medium text-forest-900">{formatRlusd(monthlyAverage)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-ink-muted">Collected this month</dt>
                  <dd className="font-medium text-forest-900">{formatRlusd(data.collectedThisMonth)}</dd>
                </div>
              </dl>
              <p className="mt-4 rounded-2xl bg-cream px-4 py-3 text-xs leading-relaxed text-ink-muted">
                About {formatNaira(latest.amount)} at the sample rate of ₦1,600 per RLUSD. Figures are illustrative
                and come from mock data.
              </p>
            </>
          ) : (
            <p className="mt-4 rounded-2xl bg-cream px-4 py-6 text-center text-sm leading-relaxed text-ink-muted">
              No collections yet. Monthly totals will appear here once circles start contributing.
            </p>
          )}
        </section>
      </div>

      <section
        aria-labelledby="members-heading"
        className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="members-heading" className="text-xl text-forest-900">
              Members
            </h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-muted">
              Search by name, circle or role, filter by status, and export the members currently shown as a mock
              CSV report.
            </p>
          </div>
          <Button
            variant="outline"
            onClick={handleExport}
            disabled={filtered.length === 0}
            className="shrink-0 self-start"
          >
            <Download className="size-4" aria-hidden="true" />
            Export report (mock CSV)
          </Button>
        </div>

        {members.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No members yet"
            description="When people join a savings circle, their contributions and payment status will appear here for the coordinator."
            className="mt-5 border-forest-900/10 bg-cream/60 py-12"
          />
        ) : (
          <>
            <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="relative w-full lg:max-w-xs">
                <label htmlFor="member-search" className="sr-only">
                  Search members by name, circle or role
                </label>
                <Search
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
                <Input
                  id="member-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search name, circle or role"
                  className="pl-10"
                  autoComplete="off"
                />
              </div>

              <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label="Filter members by status"
              >
                {STATUS_FILTERS.map((item) => {
                  const active = status === item.value;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setStatus(item.value)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500",
                        active
                          ? "border-forest-800 bg-forest-800 text-cream"
                          : "border-forest-900/12 bg-white text-ink-soft hover:border-forest-800/30 hover:bg-cream",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "rounded-full px-1.5 py-0.5 text-[10px] tabular-nums",
                          active ? "bg-cream/15 text-cream" : "bg-cream-100 text-ink-muted",
                        )}
                      >
                        {counts[item.value]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <p className="mt-3 text-xs text-ink-muted" role="status" aria-live="polite">
              Showing {filtered.length} of {members.length} {members.length === 1 ? "member" : "members"}
              {filtersActive ? " matching your filters" : ""}.
            </p>

            {filtered.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title="No members match"
                description="Try a different name, circle or role, or clear the filters to see everyone again."
                className="mt-4 border-forest-900/10 bg-cream/60 py-10"
                action={
                  <Button variant="outline" onClick={clearFilters}>
                    Clear search &amp; filters
                  </Button>
                }
              />
            ) : (
              <div className="-mx-5 mt-2 overflow-x-auto px-5 sm:-mx-6 sm:px-6">
                <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                  <caption className="sr-only">
                    Members of {data.cooperativeName} with their circle, role, payment status, total contributed,
                    join date and last payment date
                  </caption>
                  <thead>
                    <tr className="border-b border-forest-900/10 text-[11px] uppercase tracking-[0.12em] text-ink-muted">
                      <th scope="col" className="pb-3 pr-4 font-semibold">
                        Member
                      </th>
                      <th scope="col" className="pb-3 pr-4 font-semibold">
                        Circle
                      </th>
                      <th scope="col" className="pb-3 pr-4 font-semibold">
                        Status
                      </th>
                      <th scope="col" className="pb-3 pr-4 text-right font-semibold">
                        Contributed
                      </th>
                      <th scope="col" className="pb-3 pr-4 font-semibold">
                        Joined
                      </th>
                      <th scope="col" className="pb-3 font-semibold">
                        Last payment
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-900/8">
                    {filtered.map((member) => {
                      const meta = STATUS_META[member.status];
                      const isYou = member.name === user.name;
                      return (
                        <tr key={member.id} className={cn(isYou && "bg-gold-50/50")}>
                          <td className="py-3.5 pr-4">
                            <div className="flex items-center gap-3">
                              <Avatar initials={member.initials} size="sm" highlight={isYou} />
                              <div className="min-w-0">
                                <p className="truncate font-medium text-forest-900">
                                  {member.name}
                                  {isYou && (
                                    <span className="ml-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-gold-700">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="text-xs text-ink-muted">{member.role}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 pr-4 text-sm text-ink-soft">{member.circleName}</td>
                          <td className="py-3.5 pr-4">
                            <Badge variant={meta.variant} size="sm">
                              {meta.label}
                            </Badge>
                          </td>
                          <td className="py-3.5 pr-4 text-right align-top">
                            <Amount value={member.totalContributed} size="sm" align="right" />
                          </td>
                          <td className="whitespace-nowrap py-3.5 pr-4 text-xs text-ink-soft">
                            {formatDate(member.joinedAt)}
                          </td>
                          <td className="whitespace-nowrap py-3.5 text-xs text-ink-soft">
                            {member.lastPaymentDate ? (
                              <>
                                {formatDate(member.lastPaymentDate)}
                                <span className="mt-0.5 block text-[11px] text-ink-muted">
                                  {relativeTimeLabel(member.lastPaymentDate)}
                                </span>
                              </>
                            ) : (
                              <span className="text-ink-muted">No payment yet</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      <p className="mt-4 px-1 text-xs leading-relaxed text-ink-muted">
        Exporting builds a CSV in your browser from the rows currently shown. It is a mock report for the testnet
        demo and nothing leaves your device.
      </p>
    </div>
  );
}

function AdminSkeleton() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading cooperative overview">
      <span className="sr-only">Loading cooperative overview…</span>
      <div className="mb-8 space-y-3">
        <Skeleton className="h-3 w-36 rounded-full" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-full max-w-xl rounded-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
        <StatCardSkeleton />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
        <Skeleton className="h-96 rounded-3xl" />
        <Skeleton className="h-96 rounded-3xl" />
      </div>
      <div className="mt-6 rounded-3xl border border-forest-900/8 bg-white p-5 shadow-soft sm:p-6">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="mt-2 h-4 w-80 max-w-full rounded-full" />
        <div className="mt-5 flex gap-3">
          <Skeleton className="h-11 w-full max-w-xs rounded-2xl" />
          <Skeleton className="hidden h-9 w-64 rounded-full sm:block" />
        </div>
        <div className="mt-5">
          <TableSkeleton rows={7} />
        </div>
      </div>
    </div>
  );
}
