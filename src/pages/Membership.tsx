import { useMemo, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { discussionBoards } from "../data/content";
import { useMemberTools } from "../data/useMemberTools";
import "./Membership.css";

type MemberPanel = "discussions" | "bids" | "forum";

const loungeTools: { id: MemberPanel; label: string; hint: string }[] = [
  { id: "bids", label: "Bid board", hint: "Jobs posted by members" },
  { id: "forum", label: "Anonymous forum", hint: "Post-only member notices" },
  { id: "discussions", label: "Discussion boards", hint: "Referrals, practices, and specialties" },
];

export function Membership() {
  const { member, login, isAdmin } = useAuth();
  const {
    bids,
    liveForumPosts,
    postsByBoard,
    loading,
    addBid,
    submitForumPost,
    addBoardPost,
  } = useMemberTools();
  const [panel, setPanel] = useState<MemberPanel>("bids");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeBoard, setActiveBoard] = useState(discussionBoards[0].id);
  const [newTitle, setNewTitle] = useState("");
  const [newBody, setNewBody] = useState("");
  const [forumNotice, setForumNotice] = useState<string | null>(null);
  const [forumAttest, setForumAttest] = useState(false);

  const board = useMemo(
    () => discussionBoards.find((b) => b.id === activeBoard) ?? discussionBoards[0],
    [activeBoard],
  );

  async function onLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage(null);
    setError(null);
    const data = new FormData(e.currentTarget);
    const result = await login(String(data.get("email")), String(data.get("password")));
    if (result.ok) setMessage(result.message);
    else setError(result.message);
  }

  async function onBoardPost(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!member || !newTitle.trim() || !newBody.trim()) return;
    await addBoardPost(activeBoard, {
      author: member.name,
      company: member.company,
      title: newTitle.trim(),
      body: newBody.trim(),
    });
    setNewTitle("");
    setNewBody("");
  }

  async function onBid(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!member) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    await addBid({
      title: String(data.get("title")).trim(),
      tradeNeeded: String(data.get("tradeNeeded")).trim(),
      location: String(data.get("location")).trim(),
      details: String(data.get("details")).trim(),
      contact: String(data.get("contact")).trim(),
      author: member.name,
      company: member.company,
    });
    form.reset();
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

  if (member) {
    return (
      <div className="membership membership--member">
        <section className="member-hero">
          <div className="member-hero__inner member-hero__inner--lounge">
            <div className="member-hero__copy">
              <p className="eyebrow">Members Lounge</p>
              <h1>Welcome, {member.name}</h1>
              <p>
                Bid work, share notices, and talk shop with vetted Austin County contractors.
                Association tools stay members-only.
              </p>
            </div>
            <aside className="member-identity" aria-label="Signed-in member">
              <p className="member-identity__label">Signed in</p>
              <p className="member-identity__company">{member.company}</p>
              <p className="member-identity__meta">
                {member.trade || "Member"}
                {member.phone ? ` · ${member.phone}` : ""}
              </p>
              <span className={isAdmin ? "badge badge--admin" : "badge badge--member"}>
                {isAdmin ? "Board admin" : "Approved member"}
              </span>
            </aside>
          </div>
        </section>

        <nav className="lounge-shortcuts" aria-label="Member resources">
          <div className="lounge-shortcuts__inner">
            <Link to="/members">Member directory</Link>
            <Link to="/education">Education calendar</Link>
            <Link to="/permits">Permits &amp; Texas 811</Link>
            {isAdmin ? <Link to="/admin">Admin console</Link> : null}
          </div>
        </nav>

        <section className="boards">
          <div className="boards__inner boards__inner--tools">
            <aside className="boards__nav" aria-label="Members Lounge">
              <p className="boards__nav-label">Lounge tools</p>
              {loungeTools.map((tool) => (
                <button
                  key={tool.id}
                  type="button"
                  className={panel === tool.id ? "boards__nav-btn is-active" : "boards__nav-btn"}
                  onClick={() => setPanel(tool.id)}
                >
                  <span className="boards__nav-title">{tool.label}</span>
                  <span className="boards__nav-hint">{tool.hint}</span>
                </button>
              ))}
            </aside>

            <div className="boards__panel">
              {loading ? (
                <p className="empty-note" role="status">
                  Loading lounge tools…
                </p>
              ) : null}

              {panel === "bids" && (
                <>
                  <header className="boards__header">
                    <p className="boards__kicker">Work exchange</p>
                    <h2>Bid board</h2>
                    <p>
                      Post jobs for fellow members to bid on — trade needed, location, and how to
                      reach you.
                    </p>
                  </header>

                  <form className="post-form" onSubmit={onBid}>
                    <h3 className="post-form__title">Post a job</h3>
                    <div className="auth-form__grid">
                      <label>
                        <span>Job title</span>
                        <input name="title" required maxLength={120} />
                      </label>
                      <label>
                        <span>Trade needed</span>
                        <input name="tradeNeeded" required maxLength={80} placeholder="e.g. Electrical" />
                      </label>
                      <label>
                        <span>Location</span>
                        <input name="location" required maxLength={120} placeholder="e.g. Sealy, TX" />
                      </label>
                      <label>
                        <span>Contact for bids</span>
                        <input name="contact" required maxLength={120} placeholder="Phone or email" />
                      </label>
                    </div>
                    <label>
                      <span>Job details</span>
                      <textarea name="details" required rows={4} maxLength={2000} />
                    </label>
                    <button type="submit" className="btn btn--primary">
                      Post job
                    </button>
                  </form>

                  <div className="panel-list-head">
                    <h3>Open jobs</h3>
                    <p>{bids.length === 0 ? "No listings yet" : `${bids.length} posted`}</p>
                  </div>
                  <ul className="post-list">
                    {bids.length === 0 ? (
                      <li className="empty-state">
                        <p className="empty-state__label">Bid board</p>
                        <h3>No jobs posted yet</h3>
                        <p>Be the first to add a job. Fellow members will see the trade, location, and how to reach you.</p>
                      </li>
                    ) : (
                      bids.map((bid) => (
                        <li key={bid.id} className="post post--bid">
                          <div className="post__meta">
                            <strong>{bid.author}</strong>
                            <span>{bid.company}</span>
                            <time dateTime={bid.date}>{bid.date}</time>
                          </div>
                          <h3>{bid.title}</h3>
                          <p className="post__tags">
                            <span>{bid.tradeNeeded}</span>
                            <span>{bid.location}</span>
                          </p>
                          <p>{bid.details}</p>
                          <p className="post__contact">Contact: {bid.contact}</p>
                        </li>
                      ))
                    )}
                  </ul>
                </>
              )}

              {panel === "forum" && (
                <>
                  <header className="boards__header">
                    <p className="boards__kicker">Members only</p>
                    <h2>Anonymous member forum</h2>
                    <p>
                      An open, members-only forum. Posts are anonymous. There are no replies or
                      comments — you can post, and that is it.
                    </p>
                  </header>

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
                    <h3 className="admin-subhead">Forum posts</h3>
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
                        <p className="empty-state__label">Anonymous forum</p>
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
                </>
              )}

              {panel === "discussions" && (
                <>
                  <div className="discussion-subnav" role="tablist" aria-label="Discussion boards">
                    {discussionBoards.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        className={
                          b.id === activeBoard
                            ? "discussion-subnav__btn is-active"
                            : "discussion-subnav__btn"
                        }
                        onClick={() => setActiveBoard(b.id)}
                      >
                        {b.name}
                      </button>
                    ))}
                  </div>

                  <header className="boards__header">
                    <p className="boards__kicker">Discussion board</p>
                    <h2>{board.name}</h2>
                    <p>{board.description}</p>
                  </header>

                  <form className="post-form" onSubmit={onBoardPost}>
                    <h3 className="post-form__title">Publish to this board</h3>
                    <label>
                      <span>Title</span>
                      <input
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        required
                        maxLength={120}
                      />
                    </label>
                    <label>
                      <span>Post</span>
                      <textarea
                        value={newBody}
                        onChange={(e) => setNewBody(e.target.value)}
                        required
                        rows={4}
                        maxLength={2000}
                      />
                    </label>
                    <button type="submit" className="btn btn--primary">
                      Publish to board
                    </button>
                  </form>

                  <div className="panel-list-head">
                    <h3>Board posts</h3>
                    <p>
                      {(postsByBoard[activeBoard] ?? []).length === 0
                        ? "No posts yet"
                        : `${(postsByBoard[activeBoard] ?? []).length} posted`}
                    </p>
                  </div>
                  <ul className="post-list">
                    {(postsByBoard[activeBoard] ?? []).length === 0 ? (
                      <li className="empty-state">
                        <p className="empty-state__label">{board.name}</p>
                        <h3>No posts yet on this board</h3>
                        <p>Start the conversation with a referral, a field note, or a specialty you want peers to know.</p>
                      </li>
                    ) : (
                      (postsByBoard[activeBoard] ?? []).map((post) => (
                        <li key={post.id} className="post">
                          <div className="post__meta">
                            <strong>{post.author}</strong>
                            <span>{post.company}</span>
                            <time dateTime={post.date}>{post.date}</time>
                          </div>
                          <h3>{post.title}</h3>
                          <p>{post.body}</p>
                        </li>
                      ))
                    )}
                  </ul>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="membership">
      <section className="auth-hero">
        <div className="auth-hero__inner">
          <p className="eyebrow">Members</p>
          <h1>Member login</h1>
          <p>
            Sign in if you are an approved member. New contractors should submit a{" "}
            <Link to="/apply">member application</Link> first.
          </p>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-panel__inner auth-panel__inner--login">
          <div className="login-card">
            <p className="login-card__kicker">Approved members</p>
            <h2>Sign in to the lounge</h2>
            <p className="login-card__lede">
              Use the email and password from your approved application.
            </p>

            {(message || error) && (
              <p className={error ? "form-alert form-alert--error" : "form-alert"} role="status">
                {error ?? message}
              </p>
            )}

            <form className="auth-form" onSubmit={(e) => void onLogin(e)}>
              <label>
                <span>Email</span>
                <input name="email" type="email" required autoComplete="username" />
              </label>
              <label>
                <span>Password</span>
                <input name="password" type="password" required autoComplete="current-password" />
              </label>
              <button type="submit" className="btn btn--primary">
                Sign in
              </button>
              <p className="auth-note">
                Need to join? <Link to="/apply">Start a member application</Link>.
              </p>
            </form>
          </div>

          <aside className="login-aside">
            <p className="login-aside__kicker">After approval</p>
            <h2>What the lounge includes</h2>
            <ul>
              <li>
                <strong>Bid board</strong>
                <span>Post jobs and connect with members who can take the work.</span>
              </li>
              <li>
                <strong>Anonymous forum</strong>
                <span>Share a members-only notice. Posts are anonymous and have no replies.</span>
              </li>
              <li>
                <strong>Discussion boards</strong>
                <span>Talk referrals, best practices, and specialty work with peers.</span>
              </li>
            </ul>
            <p className="login-aside__note">
              Applications are vetted before lounge access and before a company appears in the
              public directory.
            </p>
            <Link to="/apply" className="btn btn--primary">
              Apply for membership
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
