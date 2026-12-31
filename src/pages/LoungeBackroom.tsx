import { useEffect, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { useMemberTools } from "../data/useMemberTools";
import "./Membership.css";

export function LoungeBackroom() {
  const { member, backendReady } = useAuth();
  const { liveForumPosts, submitForumPost } = useMemberTools();
  const [forumNotice, setForumNotice] = useState<string | null>(null);
  const [forumAttest, setForumAttest] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSessionReady(true), 0);
    return () => window.clearTimeout(timer);
  }, []);

  if (!sessionReady || !backendReady) {
    return (
      <div className="membership membership--member">
        <section className="boards">
          <p className="empty-note" role="status">
            Loading…
          </p>
        </section>
      </div>
    );
  }

  if (!member) {
    return <Navigate to="/membership" replace />;
  }

  async function onForumPost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!member) return;
    if (!forumAttest) {
      setForumNotice("Confirm the attestation before posting.");
      return;
    }
    const form = e.currentTarget;
    const data = new FormData(form);
    await submitForumPost({
      title: String(data.get("title")).trim(),
      body: String(data.get("body")).trim(),
    });
    form.reset();
    setForumAttest(false);
    setForumNotice("Posted anonymously. There are no replies or comments on this forum.");
  }

  return (
    <div className="membership membership--member">
      <section className="member-hero">
        <div className="member-hero__inner">
          <p className="eyebrow">Members only</p>
          <h1>Back room</h1>
          <p>
            An unlisted members-only board. Posts are anonymous. There are no replies or comments.
          </p>
        </div>
      </section>

      <section className="boards">
        <div className="boards__panel boards__panel--solo">
          <div className="legal-callout legal-callout--strong" role="note">
            <p>
              <strong>Disclaimer:</strong> ACAC does not bear any responsibility for what is
              posted on this forum. Posts are the sole responsibility of the individual who
              submits them. ACAC does not verify, endorse, warrant, or guarantee the accuracy
              of any post. Use your own judgment and verify information independently before
              acting.
            </p>
          </div>

          <div className="legal-callout">
            <p>
              <strong>Posting rules:</strong> share only firsthand facts you believe are
              true. Do not include SSNs, bank numbers, medical details, or rumor. False or
              malicious posts can create legal risk for you. See{" "}
              <Link to="/terms">Terms</Link>.
            </p>
          </div>

          {forumNotice ? (
            <p className="form-alert" role="status">
              {forumNotice}
            </p>
          ) : null}

          <form className="post-form" onSubmit={(e) => void onForumPost(e)}>
            <h3 className="post-form__title">Write a notice</h3>
            <label>
              <span>Title</span>
              <input name="title" required maxLength={120} />
            </label>
            <label>
              <span>Post</span>
              <textarea
                name="body"
                required
                rows={5}
                maxLength={2000}
                placeholder="Write your notice for fellow members."
              />
            </label>
            <label className="attest-check">
              <input
                type="checkbox"
                checked={forumAttest}
                onChange={(e) => setForumAttest(e.target.checked)}
                required
              />
              <span>
                I attest this post is based on firsthand facts I believe are true, does not
                include sensitive personal data, and is submitted in good faith. I understand
                my name will not appear, and ACAC is not responsible for this post.
              </span>
            </label>
            <button type="submit" className="btn btn--primary">
              Post anonymously
            </button>
          </form>

          <div className="panel-list-head">
            <h3 className="admin-subhead">Notices</h3>
            <p>
              {liveForumPosts.length === 0
                ? "No notices yet"
                : `${liveForumPosts.length} posted`}
            </p>
          </div>
          <p className="forum-board-note">
            Anonymous posts only — no replies, no comments, no names.
          </p>
          <ul className="post-list">
            {liveForumPosts.length === 0 ? (
              <li className="empty-state">
                <p className="empty-state__label">Back room</p>
                <h3>No posts yet</h3>
                <p>Be the first to post a notice. Names stay hidden, and there are no replies.</p>
              </li>
            ) : (
              liveForumPosts.map((entry) => (
                <li key={entry.id} className="post post--forum">
                  <div className="post__meta">
                    <span className="badge">anonymous</span>
                    <time dateTime={entry.date}>{entry.date}</time>
                  </div>
                  <h3>{entry.title}</h3>
                  <p>{entry.body}</p>
                </li>
              ))
            )}
          </ul>
          <p className="dashboard-quiet">
            <Link to="/lounge">Back to dashboard</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
