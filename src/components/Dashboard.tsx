import { useEffect, useState, type SubmitEvent } from "react";
import { apiFetch } from "../api/client";
import type { Subscription, SubscriptionSummary, User } from "../types/api";

interface DashboardProps {
  onLogout: () => void;
}

export function Dashboard({ onLogout }: DashboardProps) {
  const [user, setUser] = useState<User | null>(null);
  const [summary, setSummary] = useState<SubscriptionSummary | null>(null);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [billingCycle, setBillingCycle] = useState<"MONTHLY" | "YEARLY">(
    "MONTHLY",
  );
  const [nextBillingDate, setNextBillingDate] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const loadData = async () => {
    try {
      setError(null);
      const [userData, summaryData, subsData] = await Promise.all([
        apiFetch<User>("/users/me"),
        apiFetch<SubscriptionSummary>("/subscriptions/summary"),
        apiFetch<Subscription[]>("/subscriptions"),
      ]);
      setUser(userData);
      setSummary(summaryData);
      setSubscriptions(subsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const fetchInitialData = async () => {
      try {
        const [userData, summaryData, subsData] = await Promise.all([
          apiFetch<User>("/users/me"),
          apiFetch<SubscriptionSummary>("/subscriptions/summary"),
          apiFetch<Subscription[]>("/subscriptions"),
        ]);

        if (isMounted) {
          setUser(userData);
          setSummary(summaryData);
          setSubscriptions(subsData);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load data");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, []);
  const handleUpdateUser = async (
    patch: Partial<Pick<User, "baseCurrency" | "plan">>,
  ) => {
    try {
      setError(null);
      await apiFetch<User>("/users/me", {
        method: "PATCH",
        body: JSON.stringify(patch),
      });
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update settings",
      );
    }
  };

  const handleAddSubscription = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      await apiFetch("/subscriptions", {
        method: "POST",
        body: JSON.stringify({
          name,
          price: Number(price),
          currency,
          billingCycle,
          ...(nextBillingDate
            ? { nextBillingDate: new Date(nextBillingDate).toISOString() }
            : {}),
        }),
      });

      setName("");
      setPrice("");
      setNextBillingDate("");
      await loadData();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create subscription",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (sub: Subscription) => {
    try {
      setError(null);
      await apiFetch(`/subscriptions/${sub.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isActive: !sub.isActive }),
      });
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update subscription",
      );
    }
  };

  const handleDelete = async (id: number) => {
    try {
      setError(null);
      await apiFetch(`/subscriptions/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to delete subscription",
      );
    }
  };

  if (loading) {
    return <div className="container">Loading...</div>;
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>Subscription Tracker</h1>
          {user && <span className="muted">{user.email}</span>}
        </div>
        <button onClick={onLogout} className="secondary-btn">
          Logout
        </button>
      </header>

      {error && <div className="error">{error}</div>}

      {user && (
        <section className="card settings-bar">
          <div className="setting-group">
            <label>Base Currency:</label>
            <select
              value={user.baseCurrency}
              onChange={(e) =>
                handleUpdateUser({ baseCurrency: e.target.value })
              }>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="RUB">RUB</option>
            </select>
          </div>

          <div className="setting-group">
            <label>Plan:</label>
            <button
              type="button"
              className={user.plan === "PRO" ? "badge-pro" : "badge-free"}
              onClick={() =>
                handleUpdateUser({
                  plan: user.plan === "FREE" ? "PRO" : "FREE",
                })
              }>
              {user.plan} (Click to switch)
            </button>
          </div>
        </section>
      )}

      {summary && (
        <section className="summary-grid">
          <div className="card stat-card">
            <span className="muted">Active Subscriptions</span>
            <strong>{summary.activeSub}</strong>
          </div>
          <div className="card stat-card">
            <span className="muted">Monthly Total</span>
            <strong>
              {summary.monthlyTotal.toFixed(2)} {summary.baseCurrency}
            </strong>
          </div>
          <div className="card stat-card">
            <span className="muted">Yearly Total</span>
            <strong>
              {summary.yearlyTotal.toFixed(2)} {summary.baseCurrency}
            </strong>
          </div>
        </section>
      )}

      <section className="card">
        <h2>Add Subscription</h2>
        <form onSubmit={handleAddSubscription} className="add-form">
          <input
            type="text"
            placeholder="Service name (e.g. Netflix)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="Price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
            <option value="RUB">RUB</option>
          </select>
          <select
            value={billingCycle}
            onChange={(e) =>
              setBillingCycle(e.target.value as "MONTHLY" | "YEARLY")
            }>
            <option value="MONTHLY">MONTHLY</option>
            <option value="YEARLY">YEARLY</option>
          </select>
          <input
            type="date"
            value={nextBillingDate}
            onChange={(e) => setNextBillingDate(e.target.value)}
          />
          <button type="submit" disabled={submitting}>
            {submitting ? "Adding..." : "Add"}
          </button>
        </form>
        {formError && <div className="error">{formError}</div>}
      </section>

      <section className="card">
        <h2>Subscriptions</h2>
        {subscriptions.length === 0 ? (
          <p className="muted">No subscriptions yet.</p>
        ) : (
          <ul className="sub-list">
            {subscriptions.map((sub) => (
              <li
                key={sub.id}
                className={`sub-item ${sub.isActive ? "" : "inactive"}`}>
                <div>
                  <strong>{sub.name}</strong>
                  <div className="muted">
                    {sub.price} {sub.currency} /{" "}
                    {sub.billingCycle.toLowerCase()} · Next:{" "}
                    {new Date(sub.nextBillingDate).toLocaleDateString()}
                  </div>
                </div>
                <div className="actions">
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => handleToggleActive(sub)}>
                    {sub.isActive ? "Pause" : "Resume"}
                  </button>
                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => handleDelete(sub.id)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
