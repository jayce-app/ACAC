import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export type JobStatus = "scheduled" | "in_progress" | "done";

export type MemberJob = {
  id: string;
  title: string;
  location: string;
  startDate: string;
  endDate: string;
  status: JobStatus;
  notes: string;
};

export type MemberJobInput = Omit<MemberJob, "id">;

function jobsKey(email: string) {
  return `acac-member-jobs-v1:${email.trim().toLowerCase()}`;
}

function loadLocalJobs(email: string): MemberJob[] {
  try {
    const raw = localStorage.getItem(jobsKey(email));
    if (!raw) return [];
    const list = JSON.parse(raw) as MemberJob[];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveLocalJobs(email: string, jobs: MemberJob[]) {
  localStorage.setItem(jobsKey(email), JSON.stringify(jobs));
}

function fromRow(row: Record<string, unknown>): MemberJob {
  const status = row.status;
  return {
    id: String(row.id),
    title: String(row.title ?? ""),
    location: String(row.location ?? ""),
    startDate: String(row.start_date ?? ""),
    endDate: String(row.end_date ?? ""),
    status:
      status === "in_progress" || status === "done" || status === "scheduled"
        ? status
        : "scheduled",
    notes: String(row.notes ?? ""),
  };
}

export function useMemberJobs() {
  const { member } = useAuth();
  const usingCloud = isSupabaseConfigured;
  const [jobs, setJobs] = useState<MemberJob[]>([]);
  const [loading, setLoading] = useState(Boolean(member));

  const refresh = useCallback(async () => {
    if (!member) {
      setJobs([]);
      setLoading(false);
      return;
    }
    if (!usingCloud || !supabase || !member.id) {
      setJobs(loadLocalJobs(member.email));
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("member_jobs")
      .select("id, title, location, start_date, end_date, status, notes")
      .eq("member_id", member.id)
      .order("start_date", { ascending: true });
    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }
    setJobs((data ?? []).map((row) => fromRow(row as Record<string, unknown>)));
    setLoading(false);
  }, [member, usingCloud]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const addJob = useCallback(
    async (input: MemberJobInput) => {
      if (!member) return;
      if (usingCloud && supabase && member.id) {
        await supabase.from("member_jobs").insert({
          member_id: member.id,
          title: input.title,
          location: input.location,
          start_date: input.startDate,
          end_date: input.endDate,
          status: input.status,
          notes: input.notes,
        });
        await refresh();
        return;
      }
      const next: MemberJob = { ...input, id: `job-${Date.now()}` };
      setJobs((prev) => {
        const list = [next, ...prev];
        saveLocalJobs(member.email, list);
        return list;
      });
    },
    [member, usingCloud, refresh],
  );

  const updateJob = useCallback(
    async (id: string, input: MemberJobInput) => {
      if (!member) return;
      if (usingCloud && supabase && member.id) {
        await supabase
          .from("member_jobs")
          .update({
            title: input.title,
            location: input.location,
            start_date: input.startDate,
            end_date: input.endDate,
            status: input.status,
            notes: input.notes,
            updated_at: new Date().toISOString(),
          })
          .eq("id", id)
          .eq("member_id", member.id);
        await refresh();
        return;
      }
      setJobs((prev) => {
        const list = prev.map((job) => (job.id === id ? { ...input, id } : job));
        saveLocalJobs(member.email, list);
        return list;
      });
    },
    [member, usingCloud, refresh],
  );

  const deleteJob = useCallback(
    async (id: string) => {
      if (!member) return;
      if (usingCloud && supabase && member.id) {
        await supabase.from("member_jobs").delete().eq("id", id).eq("member_id", member.id);
        await refresh();
        return;
      }
      setJobs((prev) => {
        const list = prev.filter((job) => job.id !== id);
        saveLocalJobs(member.email, list);
        return list;
      });
    },
    [member, usingCloud, refresh],
  );

  return { jobs, loading, addJob, updateJob, deleteJob, refresh };
}
