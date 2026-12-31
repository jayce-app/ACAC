import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import {
  useMemberJobs,
  type JobStatus,
  type MemberJob,
  type MemberJobInput,
} from "../data/useMemberJobs";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STATUS_LABEL: Record<JobStatus, string> = {
  scheduled: "Scheduled",
  in_progress: "In progress",
  done: "Done",
};

function isoDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseIso(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

function monthLabel(year: number, month: number) {
  return new Date(year, month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });
}

function jobOnDay(job: MemberJob, day: string) {
  return job.startDate <= day && job.endDate >= day;
}

const emptyForm = (): MemberJobInput => {
  const today = isoDate(new Date());
  return {
    title: "",
    location: "",
    startDate: today,
    endDate: today,
    status: "scheduled",
    notes: "",
  };
};

export function MemberDashboard() {
  const { member, isAdmin, updateContact } = useAuth();
  const { jobs, loading, addJob, updateJob, deleteJob } = useMemberJobs();
  const today = isoDate(new Date());
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selectedDay, setSelectedDay] = useState(today);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MemberJobInput>(emptyForm);
  const [jobError, setJobError] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState(member?.name ?? "");
  const [contactPhone, setContactPhone] = useState(member?.phone ?? "");
  const [contactMessage, setContactMessage] = useState<string | null>(null);
  const [contactError, setContactError] = useState<string | null>(null);

  const cells = useMemo(() => {
    const first = new Date(cursor.year, cursor.month, 1);
    const start = new Date(cursor.year, cursor.month, 1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      return {
        iso: isoDate(date),
        day: date.getDate(),
        inMonth: date.getMonth() === cursor.month,
      };
    });
  }, [cursor]);

  const upcoming = useMemo(
    () =>
      [...jobs]
        .filter((job) => job.endDate >= today && job.status !== "done")
        .sort((a, b) => a.startDate.localeCompare(b.startDate) || a.title.localeCompare(b.title)),
    [jobs, today],
  );

  const selectedJobs = jobs.filter((job) => jobOnDay(job, selectedDay));

  if (!member) return null;

  function startCreate(day = selectedDay) {
    setEditingId(null);
    setForm({ ...emptyForm(), startDate: day, endDate: day });
    setJobError(null);
  }

  function startEdit(job: MemberJob) {
    setEditingId(job.id);
    setForm({
      title: job.title,
      location: job.location,
      startDate: job.startDate,
      endDate: job.endDate,
      status: job.status,
      notes: job.notes,
    });
    setJobError(null);
  }

  async function onSaveJob(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.title.trim() || !form.location.trim() || !form.startDate || !form.endDate) {
      setJobError("Title, customer or location, and dates are required.");
      return;
    }
    if (form.endDate < form.startDate) {
      setJobError("End date cannot be before the start date.");
      return;
    }
    const payload: MemberJobInput = {
      title: form.title.trim(),
      location: form.location.trim(),
      startDate: form.startDate,
      endDate: form.endDate,
      status: form.status,
      notes: form.notes.trim(),
    };
    if (editingId) await updateJob(editingId, payload);
    else await addJob(payload);
    setEditingId(null);
    setForm(emptyForm());
    setJobError(null);
  }

  async function onSaveContact(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setContactMessage(null);
    setContactError(null);
    const result = await updateContact({ name: contactName, phone: contactPhone });
    if (result.ok) {
      setContactMessage(result.message);
      setContactOpen(false);
    } else {
      setContactError(result.message);
    }
  }

  function shiftMonth(delta: number) {
    setCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <div className="dashboard">
      <section className="dashboard-card dashboard-profile" aria-labelledby="dashboard-profile-title">
        <div className="dashboard-card__head">
          <div>
            <p className="boards__kicker">Your membership</p>
            <h2 id="dashboard-profile-title">{member.name}</h2>
          </div>
          <span className={isAdmin ? "badge badge--admin" : "badge badge--member"}>
            {member.status === "approved" ? (isAdmin ? "Board admin" : "Approved") : member.status}
          </span>
        </div>
        <dl className="dashboard-profile__grid">
          <div>
            <dt>Company</dt>
            <dd>{member.company}</dd>
          </div>
          <div>
            <dt>Trade</dt>
            <dd>{member.trade || "—"}</dd>
          </div>
          <div>
            <dt>Phone</dt>
            <dd>{member.phone || "Not listed"}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{member.email}</dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{member.status === "approved" ? "Approved member" : member.status}</dd>
          </div>
        </dl>
        {contactMessage ? (
          <p className="form-alert" role="status">
            {contactMessage}
          </p>
        ) : null}
        {contactOpen ? (
          <form className="post-form dashboard-contact-form" onSubmit={(e) => void onSaveContact(e)}>
            <h3 className="post-form__title">Edit contact details</h3>
            {contactError ? (
              <p className="form-alert form-alert--error" role="status">
                {contactError}
              </p>
            ) : null}
            <label>
              <span>Name</span>
              <input
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                required
                maxLength={120}
              />
            </label>
            <label>
              <span>Phone</span>
              <input
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                maxLength={40}
                type="tel"
              />
            </label>
            <p className="dashboard-note">Email stays with the membership account.</p>
            <div className="dashboard-actions">
              <button type="submit" className="btn btn--primary">
                Save contact details
              </button>
              <button
                type="button"
                className="btn btn--ghost-dark"
                onClick={() => {
                  setContactOpen(false);
                  setContactName(member.name);
                  setContactPhone(member.phone);
                  setContactError(null);
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            className="btn btn--ghost-dark"
            onClick={() => {
              setContactName(member.name);
              setContactPhone(member.phone);
              setContactOpen(true);
            }}
          >
            Edit contact details
          </button>
        )}
      </section>

      <section className="dashboard-card" aria-labelledby="dashboard-calendar-title">
        <div className="dashboard-card__head">
          <div>
            <p className="boards__kicker">Private to you</p>
            <h2 id="dashboard-calendar-title">Job calendar</h2>
          </div>
          <button type="button" className="btn btn--primary" onClick={() => startCreate()}>
            Add job
          </button>
        </div>
        <p className="dashboard-note">
          Track your own jobs and schedule. Other members cannot see this calendar.
        </p>

        {loading ? (
          <p className="empty-note" role="status">
            Loading your jobs…
          </p>
        ) : null}

        <div className="job-calendar">
          <div className="job-calendar__toolbar">
            <button type="button" className="btn btn--ghost-dark" onClick={() => shiftMonth(-1)}>
              Previous
            </button>
            <h3>{monthLabel(cursor.year, cursor.month)}</h3>
            <button type="button" className="btn btn--ghost-dark" onClick={() => shiftMonth(1)}>
              Next
            </button>
          </div>
          <div className="job-calendar__weekdays">
            {WEEKDAYS.map((day) => (
              <span key={day}>{day}</span>
            ))}
          </div>
          <div className="job-calendar__grid">
            {cells.map((cell) => {
              const dayJobs = jobs.filter((job) => jobOnDay(job, cell.iso));
              return (
                <button
                  key={cell.iso}
                  type="button"
                  className={[
                    "job-calendar__day",
                    cell.inMonth ? "" : "is-outside",
                    cell.iso === today ? "is-today" : "",
                    cell.iso === selectedDay ? "is-selected" : "",
                    dayJobs.length ? "has-jobs" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    setSelectedDay(cell.iso);
                    if (!cell.inMonth) {
                      const date = parseIso(cell.iso);
                      setCursor({ year: date.getFullYear(), month: date.getMonth() });
                    }
                  }}
                >
                  <span>{cell.day}</span>
                  {dayJobs.length ? <i aria-hidden="true">{dayJobs.length}</i> : null}
                </button>
              );
            })}
          </div>
        </div>

        <div className="dashboard-split">
          <div>
            <div className="panel-list-head">
              <h3>Upcoming jobs</h3>
              <p>{upcoming.length === 0 ? "None scheduled" : `${upcoming.length} upcoming`}</p>
            </div>
            {upcoming.length === 0 ? (
              <div className="empty-state">
                <p className="empty-state__label">Job calendar</p>
                <h3>No upcoming jobs</h3>
                <p>Add a job to track the customer, dates, and status on your private calendar.</p>
              </div>
            ) : (
              <ul className="job-list">
                {upcoming.map((job) => (
                  <li key={job.id} className="job-card">
                    <div className="job-card__meta">
                      <span className={`job-status job-status--${job.status}`}>
                        {STATUS_LABEL[job.status]}
                      </span>
                      <time dateTime={job.startDate}>
                        {job.startDate}
                        {job.endDate !== job.startDate ? ` – ${job.endDate}` : ""}
                      </time>
                    </div>
                    <h3>{job.title}</h3>
                    <p>{job.location}</p>
                    {job.notes ? <p className="job-card__notes">{job.notes}</p> : null}
                    <div className="dashboard-actions">
                      <button type="button" className="btn btn--ghost-dark" onClick={() => startEdit(job)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost-dark"
                        onClick={() => void deleteJob(job.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="panel-list-head">
              <h3>{selectedDay}</h3>
              <p>{selectedJobs.length === 0 ? "No jobs" : `${selectedJobs.length} on this day`}</p>
            </div>
            {selectedJobs.length === 0 ? (
              <p className="dashboard-note">No jobs on this day. Use Add job to schedule one.</p>
            ) : (
              <ul className="job-list">
                {selectedJobs.map((job) => (
                  <li key={job.id} className="job-card">
                    <div className="job-card__meta">
                      <span className={`job-status job-status--${job.status}`}>
                        {STATUS_LABEL[job.status]}
                      </span>
                    </div>
                    <h3>{job.title}</h3>
                    <p>{job.location}</p>
                    <div className="dashboard-actions">
                      <button type="button" className="btn btn--ghost-dark" onClick={() => startEdit(job)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost-dark"
                        onClick={() => void deleteJob(job.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <form className="post-form" onSubmit={(e) => void onSaveJob(e)}>
          <h3 className="post-form__title">{editingId ? "Edit job" : "Add a job"}</h3>
          {jobError ? (
            <p className="form-alert form-alert--error" role="status">
              {jobError}
            </p>
          ) : null}
          <div className="auth-form__grid">
            <label>
              <span>Job title</span>
              <input
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                required
                maxLength={120}
              />
            </label>
            <label>
              <span>Customer or location</span>
              <input
                value={form.location}
                onChange={(e) => setForm((prev) => ({ ...prev, location: e.target.value }))}
                required
                maxLength={160}
                placeholder="e.g. Sealy, TX"
              />
            </label>
            <label>
              <span>Start date</span>
              <input
                type="date"
                value={form.startDate}
                onChange={(e) => setForm((prev) => ({ ...prev, startDate: e.target.value }))}
                required
              />
            </label>
            <label>
              <span>End date</span>
              <input
                type="date"
                value={form.endDate}
                onChange={(e) => setForm((prev) => ({ ...prev, endDate: e.target.value }))}
                required
              />
            </label>
            <label>
              <span>Status</span>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, status: e.target.value as JobStatus }))
                }
              >
                <option value="scheduled">Scheduled</option>
                <option value="in_progress">In progress</option>
                <option value="done">Done</option>
              </select>
            </label>
          </div>
          <label>
            <span>Notes</span>
            <textarea
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              rows={3}
              maxLength={2000}
            />
          </label>
          <div className="dashboard-actions">
            <button type="submit" className="btn btn--primary">
              {editingId ? "Save job" : "Add job"}
            </button>
            {editingId ? (
              <button
                type="button"
                className="btn btn--ghost-dark"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm());
                  setJobError(null);
                }}
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <p className="dashboard-quiet">
        <Link to="/lounge/backroom" aria-label="More" title="">
          ···
        </Link>
      </p>
    </div>
  );
}
